import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
import { PrismaService } from '../../infrastructure/database/prisma.service';

const scrypt = promisify(scryptCallback);
const tokenHash = (token: string) => createHash('sha256').update(token).digest('hex');
const dummyHash = `scrypt$00000000000000000000000000000000$${'00'.repeat(64)}`;
function deviceLabel(agent?: string) {
  if (!agent) return 'Web browser';
  const browser = /Edg\//i.test(agent)
    ? 'Edge'
    : /Firefox\//i.test(agent)
      ? 'Firefox'
      : /OPR\//i.test(agent)
        ? 'Opera'
        : /Chrome\//i.test(agent)
          ? 'Chrome'
          : /Safari\//i.test(agent)
            ? 'Safari'
            : 'Browser';
  const platform = /Android/i.test(agent)
    ? 'Android'
    : /iPhone|iPad/i.test(agent)
      ? 'iOS'
      : /Windows/i.test(agent)
        ? 'Windows'
        : /Macintosh/i.test(agent)
          ? 'macOS'
          : /Linux/i.test(agent)
            ? 'Linux'
            : 'Unknown OS';
  return `${browser} · ${platform}`;
}

async function verifyPassword(
  password: string,
  stored: string | null | undefined,
): Promise<boolean> {
  const value = stored ?? dummyHash;
  const [algorithm, salt, hex] = value.split('$');
  const valid =
    algorithm === 'scrypt' &&
    /^[a-f0-9]{32}$/i.test(salt ?? '') &&
    /^[a-f0-9]{128}$/i.test(hex ?? '');
  const expected = Buffer.from(valid ? hex : '00'.repeat(64), 'hex');
  const actual = (await scrypt(password, valid ? salt : '00'.repeat(16), 64)) as Buffer;
  return timingSafeEqual(actual, expected) && valid && Boolean(stored);
}

@Injectable()
export class LoginService {
  constructor(private readonly db: PrismaService) {}

  async login(emailInput: string, password: string, rememberMe: boolean, userAgent?: string) {
    const email = emailInput.trim().toLowerCase();
    const user = await this.db.user.findUnique({
      where: { email },
      include: { identities: true, roles: true },
    });
    const passwordHash = user?.identities.find(
      (identity) => identity.provider === 'PASSWORD',
    )?.passwordHash;
    const valid = await verifyPassword(password, passwordHash);
    if (!user || !valid || user.status !== 'ACTIVE' || !user.emailVerifiedAt)
      throw new UnauthorizedException();
    return this.createSession(user.id, rememberMe, userAgent);
  }

  async createSession(userId: string, rememberMe: boolean, userAgent?: string) {
    const user = await this.db.user.findUnique({ where: { id: userId }, include: { roles: true } });
    if (!user || user.status !== 'ACTIVE' || !user.emailVerifiedAt)
      throw new UnauthorizedException();
    const token = randomBytes(32).toString('hex');
    const seconds = rememberMe
      ? Number(process.env.AUTH_REMEMBER_SESSION_SECONDS ?? 2592000)
      : Number(process.env.AUTH_SESSION_SECONDS ?? 43200);
    const expiresAt = new Date(Date.now() + seconds * 1000);
    await this.db.authSession.create({
      data: {
        userId: user.id,
        refreshTokenHash: tokenHash(token),
        expiresAt,
        deviceLabel: deviceLabel(userAgent),
        platform: 'web',
      },
    });
    return {
      token,
      expiresAt,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        roles: user.roles.map((role) => role.roleCode),
      },
    };
  }

  async authenticate(token?: string) {
    if (!token || !/^[a-f0-9]{64}$/.test(token)) throw new UnauthorizedException();
    const session = await this.db.authSession.findUnique({
      where: { refreshTokenHash: tokenHash(token) },
      include: { user: { include: { roles: true } } },
    });
    if (
      !session ||
      session.revokedAt ||
      session.expiresAt <= new Date() ||
      session.user.status !== 'ACTIVE' ||
      !session.user.emailVerifiedAt
    )
      throw new UnauthorizedException();
    if (!session.lastSeenAt || Date.now() - session.lastSeenAt.getTime() >= 300000) {
      const updated = await this.db.authSession.updateMany({
        where: { id: session.id, revokedAt: null },
        data: { lastSeenAt: new Date() },
      });
      if (updated.count !== 1) throw new UnauthorizedException();
    }
    return {
      session,
      user: {
        id: session.user.id,
        email: session.user.email,
        displayName: session.user.displayName,
        roles: session.user.roles.map((role) => role.roleCode),
      },
    };
  }

  async logout(token?: string) {
    if (token && /^[a-f0-9]{64}$/.test(token))
      await this.db.authSession.updateMany({
        where: { refreshTokenHash: tokenHash(token), revokedAt: null },
        data: { revokedAt: new Date() },
      });
  }

  async sessions(token?: string) {
    const { session, user } = await this.authenticate(token);
    const sessions = await this.db.authSession.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        deviceLabel: true,
        platform: true,
        createdAt: true,
        lastSeenAt: true,
        expiresAt: true,
        revokedAt: true,
      },
    });
    const now = Date.now();
    return sessions.map((item) => ({
      ...item,
      current: item.id === session.id,
      status: item.revokedAt
        ? 'revoked'
        : item.expiresAt.getTime() <= now
          ? 'expired'
          : item.id === session.id
            ? 'current'
            : 'active',
    }));
  }

  async changePassword(token: string | undefined, currentPassword: string, newPassword: string) {
    const { session, user } = await this.authenticate(token);
    const identity = await this.db.authIdentity.findFirst({
      where: { userId: user.id, provider: 'PASSWORD' },
      select: { passwordHash: true },
    });
    if (!identity?.passwordHash)
      throw new ConflictException('Password sign-in is not configured for this account.');
    if (!(await verifyPassword(currentPassword, identity.passwordHash)))
      throw new BadRequestException('Current password is incorrect.');
    if (await verifyPassword(newPassword, identity.passwordHash))
      throw new BadRequestException('New password must differ from current password.');
    const salt = randomBytes(16).toString('hex');
    const passwordHash = `scrypt$${salt}$${((await scrypt(newPassword, salt, 64)) as Buffer).toString('hex')}`;
    await this.db.$transaction(async (tx) => {
      const updated = await tx.authIdentity.updateMany({
        where: { userId: user.id, provider: 'PASSWORD', passwordHash: identity.passwordHash },
        data: { passwordHash },
      });
      if (updated.count !== 1)
        throw new ConflictException('Password changed concurrently. Please try again.');
      await tx.authSession.updateMany({
        where: { userId: user.id, id: { not: session.id }, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    });
    return { message: 'Password changed successfully.' };
  }

  async revoke(token: string | undefined, id: string) {
    const { user } = await this.authenticate(token);
    await this.db.authSession.updateMany({
      where: { id, userId: user.id, revokedAt: null, expiresAt: { gt: new Date() } },
      data: { revokedAt: new Date() },
    });
  }

  async deleteInactiveSession(token: string | undefined, id: string) {
    const { user } = await this.authenticate(token);
    const result = await this.db.authSession.deleteMany({
      where: {
        id,
        userId: user.id,
        OR: [{ revokedAt: { not: null } }, { revokedAt: null, expiresAt: { lte: new Date() } }],
      },
    });
    if (result.count !== 1) throw new NotFoundException('Inactive session not found.');
  }

  async deleteInactiveSessions(token: string | undefined, ids: string[]) {
    const { user } = await this.authenticate(token);
    if (!ids.length || ids.length > 100 || new Set(ids).size !== ids.length)
      throw new BadRequestException('Invalid session selection.');
    return this.db.$transaction(async (tx) => {
      const result = await tx.authSession.deleteMany({
        where: {
          id: { in: ids },
          userId: user.id,
          OR: [{ revokedAt: { not: null } }, { revokedAt: null, expiresAt: { lte: new Date() } }],
        },
      });
      if (result.count !== ids.length)
        throw new ConflictException('Some sessions are unavailable or still active.');
      return result.count;
    });
  }

  async revokeOthers(token?: string) {
    const { session, user } = await this.authenticate(token);
    const result = await this.db.authSession.updateMany({
      where: {
        userId: user.id,
        id: { not: session.id },
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      data: { revokedAt: new Date() },
    });
    return result.count;
  }
}
