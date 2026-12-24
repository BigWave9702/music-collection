import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, UserStatus } from '@prisma/client';
import { PrismaService } from '../../infrastructure/database/prisma.service';

export type ListUsersQuery = {
  search?: string;
  status?: UserStatus;
  role?: string;
  sortBy?: 'name' | 'email' | 'status' | 'createdAt';
  order?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
};

@Injectable()
export class UsersService {
  constructor(private readonly db: PrismaService) {}

  async get(id: string) {
    const user = await this.db.user.findUnique({
      where: { id },
      select: {
        id: true,
        displayName: true,
        email: true,
        gender: true,
        dateOfBirth: true,
        country: true,
        phone: true,
        socialUrl: true,
        avatarUrl: true,
        status: true,
        createdAt: true,
        roles: {
          where: { role: { deletedAt: null } },
          select: { role: { select: { code: true, displayName: true } } },
          orderBy: { roleCode: 'asc' },
        },
      },
    });
    if (!user) throw new NotFoundException('User not found.');
    const { roles, ...profile } = user;
    return {
      user: {
        ...profile,
        roles: roles.map(({ role }) => ({
          code: role.code,
          displayName: role.displayName ?? role.code,
        })),
      },
    };
  }

  async list(query: ListUsersQuery) {
    const search = query.search?.trim();
    const where: Prisma.UserWhereInput = {
      ...(search
        ? {
            OR: [
              { displayName: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(query.role
        ? { roles: { some: { roleCode: query.role, role: { deletedAt: null } } } }
        : {}),
    };
    const pageSize = query.pageSize ?? 10;
    const total = await this.db.user.count({ where });
    const page = Math.min(query.page ?? 1, Math.max(1, Math.ceil(total / pageSize)));
    const direction = query.order ?? 'desc';
    const field = (
      { name: 'displayName', email: 'email', status: 'status', createdAt: 'createdAt' } as const
    )[query.sortBy ?? 'createdAt'];
    const users = await this.db.user.findMany({
      where,
      orderBy: [{ [field]: direction }, { id: 'asc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        displayName: true,
        email: true,
        avatarUrl: true,
        status: true,
        createdAt: true,
        roles: {
          where: { role: { deletedAt: null } },
          select: { role: { select: { code: true, displayName: true } } },
          orderBy: { roleCode: 'asc' },
        },
      },
    });
    return {
      items: users.map(({ roles, ...user }) => ({
        ...user,
        roles: roles.map(({ role }) => ({
          code: role.code,
          displayName: role.displayName ?? role.code,
        })),
      })),
      page,
      pageSize,
      total,
    };
  }
}
