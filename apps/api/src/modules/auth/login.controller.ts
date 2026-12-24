import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import {
  IsBoolean,
  IsArray,
  ArrayNotEmpty,
  ArrayMaxSize,
  ArrayUnique,
  IsUUID,
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import type { Request, Response } from 'express';
import { LoginService } from './login.service';

class LoginDto {
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @MinLength(1) @MaxLength(128) password!: string;
  @IsOptional() @IsBoolean() rememberMe?: boolean;
}
class ChangePasswordDto {
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(128) currentPassword!: string;
  @ApiProperty({
    minLength: 8,
    maxLength: 15,
    description: 'Uppercase, lowercase, number and special character; no whitespace',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(15)
  @Matches(/^\S+$/u)
  @Matches(/[a-z]/)
  @Matches(/[A-Z]/)
  @Matches(/[0-9]/)
  @Matches(/[\p{P}\p{S}]/u)
  newPassword!: string;
}
class DeleteSessionHistoryDto {
  @ApiProperty({ type: [String], maxItems: 100 })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(100)
  @ArrayUnique()
  @IsUUID('4', { each: true })
  ids!: string[];
}
const cookieName = 'mcollection_session';
function tokenFrom(req: Request) {
  const values = (req.headers.cookie ?? '')
    .split(';')
    .map((part) => part.trim())
    .filter((part) => part.startsWith(`${cookieName}=`));
  return values.length === 1 ? values[0].slice(cookieName.length + 1) : undefined;
}
function checkOrigin(req: Request) {
  const origin = req.headers.origin;
  if (
    !origin ||
    !(process.env.CORS_ORIGINS ?? 'http://localhost:5173')
      .split(',')
      .map((item) => item.trim())
      .includes(origin)
  )
    throw new ForbiddenException();
}
function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
  };
}

@ApiTags('Authentication')
@Controller('auth')
export class LoginController {
  constructor(private readonly loginService: LoginService) {}
  @Post('login')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async login(
    @Body() body: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    checkOrigin(req);
    const result = await this.loginService.login(
      body.email,
      body.password,
      body.rememberMe === true,
      req.headers['user-agent'],
    );
    res.cookie(cookieName, result.token, {
      ...cookieOptions(),
      ...(body.rememberMe ? { expires: result.expiresAt } : {}),
    });
    res.setHeader('Cache-Control', 'no-store');
    return { user: result.user };
  }
  @Get('me')
  async me(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    res.setHeader('Cache-Control', 'no-store');
    return { user: (await this.loginService.authenticate(tokenFrom(req))).user };
  }
  @Post('change-password')
  @ApiOperation({ summary: 'Change the password for the current account' })
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async changePassword(
    @Body() body: ChangePasswordDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    checkOrigin(req);
    res.setHeader('Cache-Control', 'no-store');
    return this.loginService.changePassword(tokenFrom(req), body.currentPassword, body.newPassword);
  }
  @Post('logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    checkOrigin(req);
    await this.loginService.logout(tokenFrom(req));
    res.clearCookie(cookieName, cookieOptions());
    res.setHeader('Cache-Control', 'no-store');
    return { message: 'Logged out' };
  }
  @Get('sessions')
  async sessions(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    res.setHeader('Cache-Control', 'no-store');
    return { sessions: await this.loginService.sessions(tokenFrom(req)) };
  }
  @Post('sessions/revoke-others')
  async revokeOthers(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    checkOrigin(req);
    const revokedCount = await this.loginService.revokeOthers(tokenFrom(req));
    res.setHeader('Cache-Control', 'no-store');
    return { revokedCount };
  }
  @Post('sessions/history/delete')
  @ApiOperation({ summary: 'Permanently delete selected inactive sessions' })
  async deleteSelectedHistory(
    @Body() body: DeleteSessionHistoryDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    checkOrigin(req);
    res.setHeader('Cache-Control', 'no-store');
    return {
      deletedCount: await this.loginService.deleteInactiveSessions(tokenFrom(req), body.ids),
    };
  }
  @Delete('sessions/:id')
  async revoke(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    checkOrigin(req);
    await this.loginService.revoke(tokenFrom(req), id);
    res.setHeader('Cache-Control', 'no-store');
    return { message: 'Session revoked' };
  }
  @Delete('sessions/:id/history')
  @ApiOperation({ summary: 'Permanently delete an expired or revoked session' })
  async deleteSessionHistory(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    checkOrigin(req);
    await this.loginService.deleteInactiveSession(tokenFrom(req), id);
    res.setHeader('Cache-Control', 'no-store');
    return { message: 'Session history deleted' };
  }
}
