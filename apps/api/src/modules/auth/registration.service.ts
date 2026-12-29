import {
  BadRequestException,
  ConflictException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  createHash,
  createHmac,
  randomBytes,
  randomInt,
  randomUUID,
  scrypt as scryptCallback,
} from 'crypto';
import { promisify } from 'util';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { MailService } from '../../infrastructure/mail/mail.service';

const scrypt = promisify(scryptCallback);
const keyFor = (secret: string) =>
  `registration:${createHash('sha256').update(secret).digest('hex')}`;
const mac = (secret: string, code: string) =>
  createHmac('sha256', secret).update(code).digest('hex');
const code = () => randomInt(0, 1000000).toString().padStart(6, '0');
type RegistrationDetails = {
  gender?: string;
  dateOfBirth?: string;
  phone?: string;
  socialUrl?: string;
  address?: {
    provinceCode: string;
    provinceName: string;
    wardCode: string;
    wardName: string;
    streetAddress: string;
    recipientName: string | null;
    recipientPhone: string | null;
    latitude: number | null;
    longitude: number | null;
  };
};

@Injectable()
export class RegistrationService {
  constructor(
    private readonly db: PrismaService,
    private readonly redis: RedisService,
    private readonly mail: MailService,
  ) {}

  async register(
    input: { email: string; displayName: string; password: string },
    details?: RegistrationDetails,
  ) {
    const email = input.email.trim().toLowerCase();
    const displayName = input.displayName.trim();
    if (!displayName) throw new BadRequestException();
    if (await this.db.user.findUnique({ where: { email }, select: { id: true } }))
      throw new ConflictException();
    const client = this.redis.getClient();
    const limitKey = `registration:limit:${createHash('sha256').update(email).digest('hex')}`;
    const count = (await client.eval(
      "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],3600) end; return n",
      1,
      limitKey,
    )) as number;
    if (count > 5) throw new ConflictException();
    const secret = randomBytes(32).toString('hex');
    const salt = randomBytes(16).toString('hex');
    const hash = (await scrypt(input.password, salt, 64)) as Buffer;
    const otp = code();
    const key = keyFor(secret);
    const expiresAt = Date.now() + 180000;
    await client.hset(key, {
      email,
      displayName,
      limitKey,
      passwordHash: `scrypt$${salt}$${hash.toString('hex')}`,
      codeMac: mac(secret, otp),
      expiresAt,
      resendAt: Date.now() + 60000,
      attempts: 0,
      details: details ? JSON.stringify(details) : '',
    });
    await client.expire(key, 900);
    try {
      await this.mail.sendVerificationCode(email, otp);
    } catch {
      await client.del(key);
      throw new ServiceUnavailableException();
    }
    return { registrationSecret: secret, expiresAt, resendAvailableAt: expiresAt - 120000 };
  }

  async resend(secret: string) {
    const client = this.redis.getClient();
    const key = keyFor(secret);
    const otp = code();
    const now = Date.now();
    const result = await client.eval(
      `
      if redis.call('EXISTS',KEYS[1])==0 then return false end
      if tonumber(redis.call('HGET',KEYS[1],'verifyingUntil') or '0')>tonumber(ARGV[1]) then return false end
      if tonumber(redis.call('HGET',KEYS[1],'resendAt'))>tonumber(ARGV[1]) then return false end
      local limit=redis.call('HGET',KEYS[1],'limitKey')
      local n=redis.call('INCR',limit)
      if n==1 then redis.call('EXPIRE',limit,3600) end
      if n>5 then return false end
      redis.call('HSET',KEYS[1],'codeMac',ARGV[2],'expiresAt',ARGV[3],'resendAt',ARGV[4],'attempts',0)
      redis.call('EXPIRE',KEYS[1],900)
      return redis.call('HGET',KEYS[1],'email')`,
      1,
      key,
      now,
      mac(secret, otp),
      now + 180000,
      now + 60000,
    );
    if (typeof result !== 'string') throw new BadRequestException();
    try {
      await this.mail.sendVerificationCode(result, otp);
    } catch {
      throw new ServiceUnavailableException();
    }
    return { expiresAt: now + 180000, resendAvailableAt: now + 60000 };
  }

  async verify(secret: string, otp: string) {
    const client = this.redis.getClient();
    const key = keyFor(secret);
    const claim = randomBytes(16).toString('hex');
    const result = await client.eval(
      `
      if redis.call('EXISTS',KEYS[1])==0 then return false end
      if tonumber(redis.call('HGET',KEYS[1],'expiresAt'))<=tonumber(ARGV[1]) then return false end
      if tonumber(redis.call('HGET',KEYS[1],'verifyingUntil') or '0')>tonumber(ARGV[1]) then return false end
      if tonumber(redis.call('HGET',KEYS[1],'attempts'))>=3 then return false end
      if redis.call('HGET',KEYS[1],'codeMac')~=ARGV[2] then redis.call('HINCRBY',KEYS[1],'attempts',1); return false end
      local data=redis.call('HMGET',KEYS[1],'email','displayName','passwordHash','details')
      redis.call('HSET',KEYS[1],'verifyingClaim',ARGV[3],'verifyingUntil',ARGV[4]); return data`,
      1,
      key,
      Date.now(),
      mac(secret, otp),
      claim,
      Date.now() + 30000,
    );
    if (!Array.isArray(result) || (result.length !== 3 && result.length !== 4))
      throw new BadRequestException();
    const [email, displayName, passwordHash, serialized] = result as string[];
    const details: RegistrationDetails = serialized ? JSON.parse(serialized) : {};
    try {
      await this.db.$transaction(async (tx) => {
        await tx.role.upsert({ where: { code: 'user' }, create: { code: 'user' }, update: {} });
        const user = await tx.user.create({
          data: {
            email,
            displayName,
            emailVerifiedAt: new Date(),
            gender: details.gender ?? null,
            dateOfBirth: details.dateOfBirth
              ? new Date(`${details.dateOfBirth}T00:00:00.000Z`)
              : null,
            phone: details.phone ?? null,
            socialUrl: details.socialUrl ?? null,
            country: details.address ? 'VN' : null,
            identities: { create: { provider: 'PASSWORD', passwordHash } },
            roles: { create: { roleCode: 'user' } },
          },
        });
        if (details.address) {
          const a = details.address;
          const expires =
            a.latitude === null ? null : new Date(Date.now() + 29 * 24 * 60 * 60 * 1000);
          await tx.$executeRaw`INSERT INTO user_addresses (id, user_id, country, recipient_name, recipient_phone, is_default, province_code, province_name, ward_code, ward_name, street_address, latitude, longitude, location_expires_at, updated_at) VALUES (${randomUUID()}::uuid, ${user.id}::uuid, ${'VN'}, ${a.recipientName}, ${a.recipientPhone}, true, ${a.provinceCode}, ${a.provinceName}, ${a.wardCode}, ${a.wardName}, ${a.streetAddress}, ${a.latitude}, ${a.longitude}, ${expires}, NOW())`;
        }
      });
    } catch (error) {
      await client.eval(
        "if redis.call('HGET',KEYS[1],'verifyingClaim')==ARGV[1] then redis.call('HDEL',KEYS[1],'verifyingClaim','verifyingUntil') end",
        1,
        key,
        claim,
      );
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')
        throw new ConflictException();
      throw error;
    }
    try {
      await client.eval(
        "if redis.call('HGET',KEYS[1],'verifyingClaim')==ARGV[1] then redis.call('DEL',KEYS[1]) end",
        1,
        key,
        claim,
      );
    } catch {
      /* The account is already committed; the temporary key expires automatically. */
    }
    return { message: 'Registration completed' };
  }
}
