import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../infrastructure/database/prisma.service';

export type RoleListQuery = {
  search?: string;
  assignment?: 'all' | 'assigned' | 'unassigned';
  sortBy?: 'code' | 'name' | 'users' | 'assignment';
  order?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
};

@Injectable()
export class RolesService {
  constructor(private readonly db: PrismaService) {}

  async list(query: RoleListQuery) {
    const pageSize = query.pageSize ?? 10;
    const search = query.search?.trim();
    const where: Prisma.RoleWhereInput = {
      deletedAt: null,
      ...(search
        ? {
            OR: [
              { code: { contains: search, mode: 'insensitive' } },
              { displayName: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(query.assignment === 'assigned' ? { users: { some: {} } } : {}),
      ...(query.assignment === 'unassigned' ? { users: { none: {} } } : {}),
    };
    const total = await this.db.role.count({ where });
    const page = Math.min(query.page ?? 1, Math.max(1, Math.ceil(total / pageSize)));
    const direction = query.order ?? 'asc';
    const orderBy: Prisma.RoleOrderByWithRelationInput[] =
      query.sortBy === 'users' || query.sortBy === 'assignment'
        ? [{ users: { _count: direction } }, { code: 'asc' }]
        : query.sortBy === 'name'
          ? [{ displayName: direction }, { code: 'asc' }]
          : [{ code: direction }];
    const roles = await this.db.role.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: { code: true, displayName: true, _count: { select: { users: true } } },
    });
    return {
      items: roles.map((role) => ({
        code: role.code,
        displayName: role.displayName ?? role.code,
        userCount: role._count.users,
      })),
      page,
      pageSize,
      total,
    };
  }

  async create(code: string, displayName?: string) {
    try {
      return await this.db.role.create({
        data: { code, displayName: displayName?.trim() || code },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')
        throw new ConflictException('Role code already exists.');
      throw error;
    }
  }

  async rename(code: string, displayName: string) {
    const result = await this.db.role.updateMany({
      where: { code, deletedAt: null },
      data: { displayName: displayName.trim() },
    });
    if (!result.count) throw new ConflictException('Role is unavailable.');
    return { code, displayName: displayName.trim() };
  }

  async remove(codes: string[]) {
    if (codes.some((code) => ['admin', 'user', 'artist', 'seller'].includes(code)))
      throw new ConflictException('System roles cannot be deleted.');
    return this.db.$transaction(async (tx) => {
      const result = await tx.role.updateMany({
        where: { code: { in: codes }, deletedAt: null, users: { none: {} } },
        data: { deletedAt: new Date() },
      });
      if (result.count !== codes.length)
        throw new ConflictException('Some roles are unavailable or assigned to users.');
      return { count: result.count };
    });
  }
}
