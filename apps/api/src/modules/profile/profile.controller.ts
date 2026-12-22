import {
  Body,
  CanActivate,
  Controller,
  ExecutionContext,
  ForbiddenException,
  Get,
  Injectable,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiPropertyOptional,
  ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import type { Request, Response } from 'express';
import { LoginService } from '../auth/login.service';
import { ProfileService } from './profile.service';
import type { ProfileImageFile } from './profile.service';

class UpdateProfileDto {
  @ApiPropertyOptional()
  @ValidateIf((_o, value) => value !== undefined)
  @IsString()
  @MaxLength(100)
  displayName?: string;
  @ApiPropertyOptional({ nullable: true, enum: ['male', 'female', 'other'] })
  @IsOptional()
  @IsIn(['male', 'female', 'other'])
  gender?: string | null;
  @ApiPropertyOptional({ nullable: true, example: '2002-07-09' })
  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  dateOfBirth?: string | null;
  @ApiPropertyOptional({ nullable: true, example: 'VN' })
  @IsOptional()
  @IsString()
  @Matches(/^[A-Z]{2}$/)
  country?: string | null;
  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @Matches(/^\+?[0-9]{7,15}$/)
  phone?: string | null;
  @ApiPropertyOptional({ nullable: true }) @IsOptional() @IsString() @MaxLength(500) socialUrl?:
    string | null;
}
class UpdateNotificationsDto {
  @ApiPropertyOptional()
  @ValidateIf((_o, value) => value !== undefined)
  @IsBoolean()
  emailOnFollow?: boolean;
  @ApiPropertyOptional()
  @ValidateIf((_o, value) => value !== undefined)
  @IsBoolean()
  emailOnReply?: boolean;
  @ApiPropertyOptional()
  @ValidateIf((_o, value) => value !== undefined)
  @IsBoolean()
  emailOnMention?: boolean;
  @ApiPropertyOptional()
  @ValidateIf((_o, value) => value !== undefined)
  @IsBoolean()
  emailProductNews?: boolean;
}

@Injectable()
export class ProfileImageGuard implements CanActivate {
  constructor(private readonly login: LoginService) {}
  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<Request & { profileUserId?: string }>();
    const origins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
      .split(',')
      .map((value) => value.trim());
    if (!req.headers.origin || !origins.includes(req.headers.origin))
      throw new ForbiddenException();
    const values = (req.headers.cookie ?? '')
      .split(';')
      .map((part) => part.trim())
      .filter((part) => part.startsWith('mcollection_session='));
    req.profileUserId = (
      await this.login.authenticate(
        values.length === 1 ? values[0].slice('mcollection_session='.length) : undefined,
      )
    ).user.id;
    return true;
  }
}

@ApiTags('Profile')
@Controller('profile')
export class ProfileController {
  constructor(
    private readonly login: LoginService,
    private readonly profiles: ProfileService,
  ) {}
  private async identity(req: Request) {
    const values = (req.headers.cookie ?? '')
      .split(';')
      .map((part) => part.trim())
      .filter((part) => part.startsWith('mcollection_session='));
    return (
      await this.login.authenticate(
        values.length === 1 ? values[0].slice('mcollection_session='.length) : undefined,
      )
    ).user;
  }
  @Get('me')
  async get(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    res.setHeader('Cache-Control', 'no-store');
    return this.profiles.get((await this.identity(req)).id);
  }
  @Patch('me')
  async update(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body() body: UpdateProfileDto,
  ) {
    const origins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
      .split(',')
      .map((value) => value.trim());
    if (!req.headers.origin || !origins.includes(req.headers.origin))
      throw new ForbiddenException();
    res.setHeader('Cache-Control', 'no-store');
    return this.profiles.update((await this.identity(req)).id, body);
  }
  @Get('me/notification-preferences')
  async getNotifications(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    res.setHeader('Cache-Control', 'no-store');
    return this.profiles.getNotifications((await this.identity(req)).id);
  }
  @Patch('me/notification-preferences')
  async updateNotifications(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body() body: UpdateNotificationsDto,
  ) {
    const origins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
      .split(',')
      .map((value) => value.trim());
    if (!req.headers.origin || !origins.includes(req.headers.origin))
      throw new ForbiddenException();
    res.setHeader('Cache-Control', 'no-store');
    return this.profiles.updateNotifications((await this.identity(req)).id, body);
  }
  @Post('me/images/:kind')
  @UseGuards(ProfileImageGuard)
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0 } }),
  )
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: 'Upload or replace the current user avatar or banner' })
  @ApiParam({ name: 'kind', enum: ['avatar', 'banner'] })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  async image(
    @Req() req: Request & { profileUserId?: string },
    @Res({ passthrough: true }) res: Response,
    @Param('kind') kind: string,
    @UploadedFile() file?: ProfileImageFile,
  ) {
    res.setHeader('Cache-Control', 'no-store');
    return this.profiles.uploadImage(req.profileUserId!, kind, file);
  }
}
