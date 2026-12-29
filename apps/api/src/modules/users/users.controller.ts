import {
  Body,
  BadRequestException,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  Req,
  Res,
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
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsNumber,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import type { Request, Response } from 'express';
import { LoginService } from '../auth/login.service';
import { RegisterDto, RequestDto, VerifyDto } from '../auth/registration.controller';
import { RegistrationService } from '../auth/registration.service';
import { UpdateProfileDto } from '../profile/profile.controller';
import { ProfileService } from '../profile/profile.service';
import { AddressService } from '../profile/address.service';
import { AddressDto } from '../profile/address.controller';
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

class NewUserAddressDto {
  @IsString() @Matches(/^\d{2}$/) provinceCode!: string;
  @IsString() @Matches(/^\d{5}$/) wardCode!: string;
  @IsString() @MaxLength(300) streetAddress!: string;
  @IsOptional() @IsString() @MaxLength(120) recipientName?: string;
  @IsOptional() @IsString() @MaxLength(30) recipientPhone?: string;
  @IsOptional() @IsNumber({ allowNaN: false, allowInfinity: false }) @Min(-90) @Max(90) latitude?:
    number | null;
  @IsOptional()
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(-180)
  @Max(180)
  longitude?: number | null;
}
class AdminRegisterDto extends RegisterDto {
  @IsOptional() @IsIn(['male', 'female', 'other']) gender?: string;
  @IsOptional() @IsString() @Matches(/^\d{4}-\d{2}-\d{2}$/) dateOfBirth?: string;
  @IsOptional() @IsString() @Matches(/^\+?[0-9]{7,15}$/) phone?: string;
  @IsOptional() @IsString() @MaxLength(500) socialUrl?: string;
  @IsOptional() @ValidateNested() @Type(() => NewUserAddressDto) address?: NewUserAddressDto;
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
    private readonly addresses: AddressService,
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

  @Get(':id/addresses')
  async listAddresses(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.authorize(req);
    res.setHeader('Cache-Control', 'no-store');
    await this.users.get(id);
    return this.addresses.list(id);
  }

  @Post(':id/addresses')
  async createAddress(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: AddressDto,
    @Req() req: Request,
  ) {
    await this.authorize(req, true);
    await this.users.get(id);
    return this.addresses.save(id, body, undefined, true);
  }

  @Put(':id/addresses/:addressId')
  async updateAddress(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('addressId', ParseUUIDPipe) addressId: string,
    @Body() body: AddressDto,
    @Req() req: Request,
  ) {
    await this.authorize(req, true);
    await this.users.get(id);
    return this.addresses.save(id, body, addressId);
  }

  @Put(':id/addresses/:addressId/default')
  async setDefaultAddress(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('addressId', ParseUUIDPipe) addressId: string,
    @Req() req: Request,
  ) {
    await this.authorize(req, true);
    await this.users.get(id);
    return this.addresses.setDefault(id, addressId);
  }

  @Delete(':id/addresses/:addressId')
  async deleteAddress(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('addressId', ParseUUIDPipe) addressId: string,
    @Req() req: Request,
  ) {
    await this.authorize(req, true);
    await this.users.get(id);
    return this.addresses.remove(id, addressId);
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
  async register(@Body() body: AdminRegisterDto, @Req() req: Request) {
    await this.authorize(req, true);
    if (body.dateOfBirth) {
      const date = new Date(`${body.dateOfBirth}T00:00:00.000Z`);
      if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== body.dateOfBirth ||
        body.dateOfBirth > new Date().toISOString().slice(0, 10)
      )
        throw new BadRequestException('Invalid date');
    }
    if (body.socialUrl) {
      try {
        const url = new URL(body.socialUrl);
        if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) throw new Error();
      } catch {
        throw new BadRequestException('Invalid social URL');
      }
    }
    let address:
      | {
          provinceCode: string;
          provinceName: string;
          wardCode: string;
          wardName: string;
          streetAddress: string;
          recipientName: string | null;
          recipientPhone: string | null;
          latitude: number | null;
          longitude: number | null;
        }
      | undefined;
    if (body.address) {
      const input = body.address;
      const [provinces, wards] = await Promise.all([
        this.addresses.units(),
        this.addresses.units(input.provinceCode),
      ]);
      const province = provinces.find((item) => item.code === input.provinceCode);
      const ward = wards.find((item) => item.code === input.wardCode);
      if (
        !province ||
        !ward ||
        !input.streetAddress.trim() ||
        (input.latitude == null) !== (input.longitude == null)
      )
        throw new BadRequestException('Invalid address');
      address = {
        provinceCode: province.code,
        provinceName: `${province.type} ${province.name}`,
        wardCode: ward.code,
        wardName: `${ward.type} ${ward.name}`,
        streetAddress: input.streetAddress.trim(),
        recipientName: input.recipientName?.trim() || null,
        recipientPhone: input.recipientPhone?.trim() || null,
        latitude: input.latitude ?? null,
        longitude: input.longitude ?? null,
      };
    }
    return this.registration.register(body, {
      gender: body.gender,
      dateOfBirth: body.dateOfBirth,
      phone: body.phone,
      socialUrl: body.socialUrl,
      address,
    });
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
