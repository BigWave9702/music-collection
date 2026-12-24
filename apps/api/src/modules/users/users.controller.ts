import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiPropertyOptional,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { UserStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import type { Request } from 'express';
import { LoginService } from '../auth/login.service';
import { RegisterDto, RequestDto, VerifyDto } from '../auth/registration.controller';
import { RegistrationService } from '../auth/registration.service';
import { UpdateProfileDto } from '../profile/profile.controller';
import { ProfileService } from '../profile/profile.service';
import { UsersService } from './users.service';

class ListUsersDto {
  @ApiPropertyOptional({ maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
  @ApiPropertyOptional({ enum: UserStatus })
  @IsOptional()
  @IsIn(Object.values(UserStatus))
  status?: UserStatus;
  @ApiPropertyOptional({ maxLength: 50 }) @IsOptional() @IsString() @MaxLength(50) role?: string;
  @ApiPropertyOptional({ enum: ['name', 'email', 'status', 'createdAt'], default: 'createdAt' })
  @IsOptional()
  @IsIn(['name', 'email', 'status', 'createdAt'])
  sortBy?: 'name' | 'email' | 'status' | 'createdAt';
  @ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'desc' })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc';
  @ApiPropertyOptional({ minimum: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;
  @ApiPropertyOptional({ minimum: 1, maximum: 100, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number;
}

@ApiTags('Users')
@ApiCookieAuth('mcollection_session')
@Controller('users')
export class UsersController {
  constructor(
    private readonly users: UsersService,
    private readonly login: LoginService,
    private readonly registration: RegistrationService,
    private readonly profile: ProfileService,
  ) {}
  @Get()
  @ApiOperation({ summary: 'List users (admin only)' })
  @ApiOkResponse({ description: 'Paginated user list' })
  @ApiUnauthorizedResponse({ description: 'Missing or expired session' })
  @ApiForbiddenResponse({ description: 'Administrator role required' })
  async list(@Query() query: ListUsersDto, @Req() req: Request) {
    await this.authorize(req);
    return this.users.list(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a user profile (admin only)' })
  async get(@Param('id', ParseUUIDPipe) id: string, @Req() req: Request) {
    await this.authorize(req);
    return this.users.get(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a user profile (admin only)' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateProfileDto,
    @Req() req: Request,
  ) {
    await this.authorize(req, true);
    await this.users.get(id);
    return this.profile.update(id, body);
  }

  private async authorize(req: Request, write = false) {
    if (
      write &&
      (!req.headers.origin ||
        !(process.env.CORS_ORIGINS ?? 'http://localhost:5173')
          .split(',')
          .map((item) => item.trim())
          .includes(req.headers.origin))
    )
      throw new ForbiddenException();
    const cookies = (req.headers.cookie ?? '')
      .split(';')
      .map((part) => part.trim())
      .filter((part) => part.startsWith('mcollection_session='));
    const token =
      cookies.length === 1 ? cookies[0].slice('mcollection_session='.length) : undefined;
    const { user } = await this.login.authenticate(token);
    if (!user.roles.some((role) => role.toLowerCase() === 'admin')) throw new ForbiddenException();
  }

  @Post('registrations')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: 'Start user registration and send a verification code (admin only)' })
  async register(@Body() body: RegisterDto, @Req() req: Request) {
    await this.authorize(req, true);
    return this.registration.register(body);
  }

  @Post('registrations/verify')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @ApiOperation({ summary: 'Verify a user registration (admin only)' })
  async verify(@Body() body: VerifyDto, @Req() req: Request) {
    await this.authorize(req, true);
    return this.registration.verify(body.registrationSecret, body.code);
  }

  @Post('registrations/resend')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: 'Resend a registration verification code (admin only)' })
  async resend(@Body() body: RequestDto, @Req() req: Request) {
    await this.authorize(req, true);
    return this.registration.resend(body.registrationSecret);
  }
}
