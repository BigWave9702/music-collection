import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import {
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import type { Request, Response } from 'express';
import { LoginService } from '../auth/login.service';
import { AddressService } from './address.service';
import { VietmapService } from './vietmap.service';

export class AddressDto {
  @ApiProperty({ example: 'VN' }) @IsString() @Matches(/^[A-Z]{2}$/) country!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(120) recipientName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(30) recipientPhone?: string;
  @ApiProperty() @IsString() @Matches(/^\d{2}$/) provinceCode!: string;
  @ApiProperty() @IsString() @Matches(/^\d{5}$/) wardCode!: string;
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(300) streetAddress!: string;
  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(-90)
  @Max(90)
  latitude?: number | null;
  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(-180)
  @Max(180)
  longitude?: number | null;
}
@ApiTags('Address')
@Controller('profile')
export class AddressController {
  constructor(
    private readonly login: LoginService,
    private readonly addresses: AddressService,
    private readonly vietmap: VietmapService,
  ) {}
  private async user(req: Request) {
    const cookies = (req.headers.cookie ?? '')
      .split(';')
      .map((x) => x.trim())
      .filter((x) => x.startsWith('mcollection_session='));
    return (
      await this.login.authenticate(
        cookies.length === 1 ? cookies[0].slice('mcollection_session='.length) : undefined,
      )
    ).user.id;
  }
  private origin(req: Request) {
    const origins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
      .split(',')
      .map((x) => x.trim());
    if (!req.headers.origin || !origins.includes(req.headers.origin))
      throw new ForbiddenException();
  }
  @Get('address-units/provinces') async provinces(@Req() req: Request) {
    await this.user(req);
    return { units: await this.addresses.units() };
  }
  @Get('address-units/provinces/:code/wards') async wards(
    @Req() req: Request,
    @Param('code') code: string,
  ) {
    await this.user(req);
    return { units: await this.addresses.units(code) };
  }
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @Get('address-search')
  async search(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Query('q') query: string,
  ) {
    await this.user(req);
    res.setHeader('Cache-Control', 'no-store');
    return this.vietmap.search(query);
  }
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @Get('address-search/place')
  async place(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Query('id') id: string,
  ) {
    await this.user(req);
    res.setHeader('Cache-Control', 'no-store');
    return this.vietmap.place(id);
  }
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @Get('address-search/reverse')
  async reverse(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Query('lat') lat: string,
    @Query('lng') lng: string,
  ) {
    await this.user(req);
    res.setHeader('Cache-Control', 'no-store');
    return this.vietmap.reverse(lat, lng);
  }
  @Get('me/address') async get(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    res.setHeader('Cache-Control', 'no-store');
    return this.addresses.get(await this.user(req));
  }
  @Get('me/addresses') async list(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    res.setHeader('Cache-Control', 'no-store');
    return this.addresses.list(await this.user(req));
  }
  @Post('me/addresses') async create(@Req() req: Request, @Body() body: AddressDto) {
    this.origin(req);
    return this.addresses.save(await this.user(req), body, undefined, true);
  }
  @Put('me/addresses/:id') async update(
    @Req() req: Request,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: AddressDto,
  ) {
    this.origin(req);
    return this.addresses.save(await this.user(req), body, id);
  }
  @Put('me/addresses/:id/default') async setDefault(
    @Req() req: Request,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    this.origin(req);
    return this.addresses.setDefault(await this.user(req), id);
  }
  @Delete('me/addresses/:id') async deleteAddress(
    @Req() req: Request,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    this.origin(req);
    return this.addresses.remove(await this.user(req), id);
  }
  @Put('me/address') async save(@Req() req: Request, @Body() body: AddressDto) {
    this.origin(req);
    return this.addresses.save(await this.user(req), body);
  }
  @Delete('me/address') async remove(@Req() req: Request) {
    this.origin(req);
    return this.addresses.remove(await this.user(req));
  }
}
