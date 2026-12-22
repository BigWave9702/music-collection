import { Injectable, UnauthorizedException, ServiceUnavailableException } from '@nestjs/common';
import { createHash, randomBytes, timingSafeEqual } from 'crypto';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { LoginService } from './login.service';

const digest = (value: string) => createHash('sha256').update(value).digest('hex');
type GoogleProfile = { sub?: string; email?: string; email_verified?: boolean; name?: string };
@Injectable()
export class GoogleAuthService {
  constructor(
    private readonly db: PrismaService,
    private readonly redis: RedisService,
    private readonly login: LoginService,
  ) {}
  enabled() {
    return process.env.GOOGLE_AUTH_ENABLED === 'true';
  }
  async start() {
    if (!this.enabled()) throw new ServiceUnavailableException('Google sign-in is not configured');
    const state = randomBytes(32).toString('hex');
    const verifier = randomBytes(32).toString('base64url');
    const challenge = createHash('sha256').update(verifier).digest('base64url');
    await this.redis.getClient().set(`google-oauth:${digest(state)}`, verifier, 'EX', 600);
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.search = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      code_challenge: challenge,
      code_challenge_method: 'S256',
    }).toString();
    return { state, url: url.toString() };
  }
  async finish(state: string, cookie: string, code: string, agent?: string) {
    if (
      !this.enabled() ||
      !/^[a-f0-9]{64}$/.test(state) ||
      !/^[a-f0-9]{64}$/.test(cookie) ||
      !code ||
      code.length > 4096 ||
      !timingSafeEqual(Buffer.from(state), Buffer.from(cookie))
    )
      throw new UnauthorizedException();
    const verifier = await this.redis.getClient().getdel(`google-oauth:${digest(state)}`);
    if (!verifier) throw new UnauthorizedException();
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        code_verifier: verifier,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
        grant_type: 'authorization_code',
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!tokenResponse.ok) throw new UnauthorizedException();
    const token = (await tokenResponse.json()) as { access_token?: string; token_type?: string };
    if (!token.access_token || token.token_type?.toLowerCase() !== 'bearer')
      throw new UnauthorizedException();
    const info = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${token.access_token}` },
      signal: AbortSignal.timeout(15000),
    });
    if (!info.ok) throw new UnauthorizedException();
    const profile = (await info.json()) as GoogleProfile;
    if (
      !profile.sub ||
      profile.sub.length > 255 ||
      !profile.email ||
      profile.email.length > 254 ||
      !profile.email_verified
    )
      throw new UnauthorizedException();
    const email = profile.email.trim().toLowerCase();
    const linked = await this.db.authIdentity.findUnique({
      where: { provider_providerSubject: { provider: 'GOOGLE', providerSubject: profile.sub } },
      include: { user: true },
    });
    let userId: string;
    if (linked) {
      userId = linked.user.id;
    } else {
      const existing = await this.db.user.findUnique({
        where: { email },
        include: { identities: true },
      });
      if (existing) {
        if (
          existing.status !== 'ACTIVE' ||
          !existing.emailVerifiedAt ||
          !email.endsWith('@gmail.com') ||
          existing.identities.some((identity) => identity.provider === 'GOOGLE')
        )
          throw new UnauthorizedException();
        await this.db.authIdentity.create({
          data: { userId: existing.id, provider: 'GOOGLE', providerSubject: profile.sub },
        });
        userId = existing.id;
      } else {
        const displayName = (profile.name?.trim() || email.split('@')[0]).slice(0, 100);
        const user = await this.db.$transaction(async (tx) => {
          await tx.role.upsert({ where: { code: 'user' }, create: { code: 'user' }, update: {} });
          return tx.user.create({
            data: {
              email,
              displayName,
              emailVerifiedAt: new Date(),
              identities: { create: { provider: 'GOOGLE', providerSubject: profile.sub } },
              roles: { create: { roleCode: 'user' } },
            },
          });
        });
        userId = user.id;
      }
    }
    return this.login.createSession(userId, false, agent);
  }
}
