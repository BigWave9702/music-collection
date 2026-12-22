import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { createHash, randomBytes, scrypt as scryptCallback } from 'crypto';
import { promisify } from 'util';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { MailService } from '../../infrastructure/mail/mail.service';
import { RedisService } from '../../infrastructure/redis/redis.service';

const scrypt = promisify(scryptCallback);
const digest = (value: string) => createHash('sha256').update(value).digest('hex');
const lifetime = 15 * 60;

@Injectable()
export class PasswordRecoveryService {
  private readonly logger = new Logger(PasswordRecoveryService.name);
  constructor(
    private readonly db: PrismaService,
    private readonly redis: RedisService,
    private readonly mail: MailService,
  ) {}

  async request(emailInput: string) {
    const email = emailInput.trim().toLowerCase();
    const client = this.redis.getClient();
    const allowed = await client.set(`password-reset:limit:${digest(email)}`, '1', 'EX', 60, 'NX');
    const result = { message: 'If the account is eligible, recovery instructions will be sent.' };
    if (!allowed) return result;
    const user = await this.db.user.findUnique({ where: { email }, include: { identities: true } });
    if (
      !user ||
      user.status !== 'ACTIVE' ||
      !user.emailVerifiedAt ||
      !user.identities.some((identity) => identity.provider === 'PASSWORD')
    )
      return result;
    const token = randomBytes(32).toString('hex');
    const hash = digest(token);
    const tokenKey = `password-reset:token:${hash}`;
    const userKey = `password-reset:user:${user.id}`;
    await client
      .multi()
      .set(tokenKey, user.id, 'EX', lifetime)
      .set(userKey, hash, 'EX', lifetime)
      .exec();
    const origin = process.env.WEB_ORIGIN ?? 'http://localhost:5173';
    const url = `${origin}/reset-password#token=${token}`;
    try {
      await this.mail.sendPasswordResetLink(email, url);
    } catch {
      await client.eval(
        "if redis.call('GET',KEYS[1])==ARGV[1] then redis.call('DEL',KEYS[1]) end; return redis.call('DEL',KEYS[2])",
        2,
        userKey,
        tokenKey,
        hash,
      );
      this.logger.error('Unable to send password recovery email');
    }
    return result;
  }

  async reset(token: string, password: string) {
    const client = this.redis.getClient();
    const hash = digest(token);
    const tokenKey = `password-reset:token:${hash}`;
    const userId = await client.get(tokenKey);
    if (!userId) throw new BadRequestException();
    const salt = randomBytes(16).toString('hex');
    const passwordHash = `scrypt$${salt}$${((await scrypt(password, salt, 64)) as Buffer).toString('hex')}`;
    const claimed = await client.eval(
      "if redis.call('GET',KEYS[1])~=ARGV[1] or redis.call('GET',KEYS[2])~=ARGV[2] then return 0 end; redis.call('DEL',KEYS[1],KEYS[2]); return 1",
      2,
      tokenKey,
      `password-reset:user:${userId}`,
      userId,
      hash,
    );
    if (claimed !== 1) throw new BadRequestException();
    await this.db.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { status: true, emailVerifiedAt: true },
      });
      if (!user || user.status !== 'ACTIVE' || !user.emailVerifiedAt)
        throw new BadRequestException();
      const updated = await tx.authIdentity.updateMany({
        where: { userId, provider: 'PASSWORD' },
        data: { passwordHash },
      });
      if (updated.count !== 1) throw new BadRequestException();
      await tx.authSession.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    });
    return { message: 'Password reset successfully.' };
  }
}
