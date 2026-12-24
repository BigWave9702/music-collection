import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiPropertyOptional,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import type { Request } from 'express';
import { LoginService } from '../auth/login.service';
import { RolesService } from './roles.service';

class ListRolesDto {
  @ApiPropertyOptional({ maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
  @ApiPropertyOptional({ enum: ['all', 'assigned', 'unassigned'] })
  @IsOptional()
  @IsIn(['all', 'assigned', 'unassigned'])
  assignment?: 'all' | 'assigned' | 'unassigned';
  @ApiPropertyOptional({ enum: ['code', 'name', 'users', 'assignment'], default: 'code' })
  @IsOptional()
  @IsIn(['code', 'name', 'users', 'assignment'])
  sortBy?: 'code' | 'name' | 'users' | 'assignment';
  @ApiPropertyOptional({ enum: ['asc', 'desc'] }) @IsOptional() @IsIn(['asc', 'desc']) order?:
    'asc' | 'desc';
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
class RoleCodeDto {
  @ApiProperty({ example: 'moderator' })
  @IsString()
  @MaxLength(50)
  @Matches(/^[a-z][a-z0-9_]{1,49}$/)
  code!: string;
  @ApiPropertyOptional({ example: 'Kiểm duyệt viên' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  @Matches(/\S/)
  displayName?: string;
}
class UpdateRoleDto {
  @ApiProperty({ example: 'Quản trị viên' })
  @IsString()
  @MaxLength(100)
  @Matches(/\S/)
  displayName!: string;
}
class DeleteRolesDto {
  @ApiProperty({ type: [String], maxItems: 100 })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ArrayUnique()
  @IsString({ each: true })
  @MaxLength(50, { each: true })
  @Matches(/^[a-z][a-z0-9_]{1,49}$/, { each: true })
  codes!: string[];
}

@ApiTags('Roles')
@ApiCookieAuth('mcollection_session')
@Controller('roles')
export class RolesController {
  constructor(
    private readonly roles: RolesService,
    private readonly login: LoginService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List roles and assignment counts (admin only)' })
  @ApiOkResponse({
    description: 'Paginated roles',
    schema: {
      example: {
        items: [{ code: 'admin', displayName: 'Quản trị viên', userCount: 1 }],
        page: 1,
        pageSize: 10,
        total: 1,
      },
    },
  })
  @ApiUnauthorizedResponse({ description: 'Missing or expired session' })
  @ApiForbiddenResponse({ description: 'Administrator role required' })
  async list(@Query() query: ListRolesDto, @Req() req: Request) {
    await this.authorize(req);
    return this.roles.list(query);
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

  @Post()
  @ApiOperation({ summary: 'Create a role' })
  async create(@Body() body: RoleCodeDto, @Req() req: Request) {
    await this.authorize(req, true);
    return this.roles.create(body.code, body.displayName);
  }

  @Patch(':code')
  @ApiOperation({ summary: 'Update role display name' })
  async rename(@Param('code') code: string, @Body() body: UpdateRoleDto, @Req() req: Request) {
    await this.authorize(req, true);
    return this.roles.rename(code, body.displayName);
  }

  @Post('bulk-delete')
  @ApiOperation({ summary: 'Soft-delete unassigned custom roles' })
  async remove(@Body() body: DeleteRolesDto, @Req() req: Request) {
    await this.authorize(req, true);
    return this.roles.remove(body.codes);
  }
}
