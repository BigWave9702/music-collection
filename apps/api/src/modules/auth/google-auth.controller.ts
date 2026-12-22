import { Controller, Get, Query, Req, Res } from '@nestjs/common';
import { ApiExcludeEndpoint, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { GoogleAuthService } from './google-auth.service';

const cookieName = 'mcollection_google_state';
const stateOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/api/auth/google',
});
@ApiTags('Authentication')
@Controller('auth/google')
export class GoogleAuthController {
  constructor(private readonly google: GoogleAuthService) {}
  @Get('status')
  status() {
    return { enabled: this.google.enabled() };
  }
  @Get('start')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async start(@Res() res: Response) {
    const result = await this.google.start();
    res.setHeader('Cache-Control', 'no-store');
    res.cookie(cookieName, result.state, { ...stateOptions(), maxAge: 600000 });
    return res.redirect(result.url);
  }
  @Get('callback')
  @ApiExcludeEndpoint()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  async callback(
    @Req() req: Request,
    @Res() res: Response,
    @Query('state') state?: string,
    @Query('code') code?: string,
  ) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    const cookies = (req.headers.cookie ?? '')
      .split(';')
      .map((part) => part.trim())
      .filter((part) => part.startsWith(`${cookieName}=`));
    res.clearCookie(cookieName, stateOptions());
    const origin = process.env.WEB_ORIGIN ?? 'http://localhost:5173';
    try {
      const result = await this.google.finish(
        typeof state === 'string' ? state : '',
        cookies.length === 1 ? cookies[0].slice(cookieName.length + 1) : '',
        typeof code === 'string' ? code : '',
        req.headers['user-agent'],
      );
      res.cookie('mcollection_session', result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
      });
      return res.redirect(
        `${origin}${result.user.roles.some((role) => role.toLowerCase() === 'admin') ? '/admin/dashboard' : '/user/sessions'}`,
      );
    } catch {
      return res.redirect(`${origin}/login?google=error`);
    }
  }
}
