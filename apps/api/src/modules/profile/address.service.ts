import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  NotFoundException,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../infrastructure/database/prisma.service';

type Unit = { code: string; name: string; type: string };
type Listing = { data: Unit[]; metadata: { total: number; page: number; limit: number } };
export type AddressInput = {
  country: string;
  recipientName?: string | null;
  recipientPhone?: string | null;
  provinceCode: string;
  wardCode: string;
  streetAddress: string;
  latitude?: number | null;
  longitude?: number | null;
};

@Injectable()
export class AddressService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(AddressService.name);
  private readonly cache = new Map<string, { until: number; data: Unit[] }>();
  private timer?: ReturnType<typeof setInterval>;
  constructor(private readonly db: PrismaService) {}

  onModuleInit() {
    void this.cleanup();
    this.timer = setInterval(() => void this.cleanup(), 60 * 60 * 1000);
    this.timer.unref();
  }
  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }
  private async cleanup() {
    try {
      await this.db
        .$executeRaw`UPDATE user_addresses SET latitude = NULL, longitude = NULL, location_expires_at = NULL WHERE location_expires_at <= NOW()`;
    } catch {
      this.logger.warn('Could not remove expired address coordinates');
    }
  }
  async units(province?: string): Promise<Unit[]> {
    if (province && !/^\d{2}$/.test(province))
      throw new BadRequestException('Invalid province code');
    const key = province ?? 'provinces';
    const cached = this.cache.get(key);
    if (cached && cached.until > Date.now()) return cached.data;
    const path = province ? `new-provinces/${province}/wards` : 'new-provinces';
    const items: Unit[] = [];
    try {
      for (let page = 1; page <= 50; page++) {
        const response = await fetch(
          `https://tinhthanhpho.com/api/v1/${path}?limit=100&page=${page}`,
          { signal: AbortSignal.timeout(8000), headers: { Accept: 'application/json' } },
        );
        if (!response.ok) throw new Error(`Upstream ${response.status}`);
        const result = (await response.json()) as Listing;
        if (!Array.isArray(result.data) || !Number.isFinite(result.metadata?.total))
          throw new Error('Invalid upstream response');
        items.push(
          ...result.data.map((unit) => ({
            code: String(unit.code),
            name: String(unit.name),
            type: String(unit.type),
          })),
        );
        if (items.length >= result.metadata.total) break;
        if (!result.data.length || page === 50) throw new Error('Incomplete upstream response');
      }
      this.cache.set(key, { until: Date.now() + 24 * 60 * 60 * 1000, data: items });
      return items;
    } catch {
      if (cached) return cached.data;
      throw new BadGatewayException('Administrative data unavailable');
    }
  }
  async list(userId: string) {
    const addresses = await this.db.$queryRaw<
      Record<string, unknown>[]
    >`SELECT id, country, recipient_name AS "recipientName", recipient_phone AS "recipientPhone", is_default AS "isDefault", province_code AS "provinceCode", province_name AS "provinceName", ward_code AS "wardCode", ward_name AS "wardName", street_address AS "streetAddress", CASE WHEN location_expires_at > NOW() THEN latitude ELSE NULL END AS latitude, CASE WHEN location_expires_at > NOW() THEN longitude ELSE NULL END AS longitude, CASE WHEN location_expires_at > NOW() THEN location_expires_at ELSE NULL END AS "locationExpiresAt" FROM user_addresses WHERE user_id = ${userId}::uuid ORDER BY is_default DESC, created_at ASC, id ASC`;
    return { addresses };
  }
  async get(userId: string) {
    const [user, rows] = await Promise.all([
      this.db.user.findUniqueOrThrow({ where: { id: userId }, select: { country: true } }),
      this.db.$queryRaw<
        Record<string, unknown>[]
      >`SELECT id, country, recipient_name AS "recipientName", recipient_phone AS "recipientPhone", is_default AS "isDefault", province_code AS "provinceCode", province_name AS "provinceName", ward_code AS "wardCode", ward_name AS "wardName", street_address AS "streetAddress", CASE WHEN location_expires_at > NOW() THEN latitude ELSE NULL END AS latitude, CASE WHEN location_expires_at > NOW() THEN longitude ELSE NULL END AS longitude, CASE WHEN location_expires_at > NOW() THEN location_expires_at ELSE NULL END AS "locationExpiresAt" FROM user_addresses WHERE user_id = ${userId}::uuid ORDER BY is_default DESC, created_at ASC LIMIT 1`,
    ]);
    return {
      country: rows[0]?.country ?? user.country,
      address: rows[0] ?? null,
    };
  }
  async save(userId: string, input: AddressInput, addressId?: string, create = false) {
    if (input.country !== 'VN') throw new BadRequestException('Invalid country');
    const [provinces, wards] = await Promise.all([this.units(), this.units(input.provinceCode)]);
    const province = provinces.find((item) => item.code === input.provinceCode);
    const ward = wards.find((item) => item.code === input.wardCode);
    const street = input.streetAddress.trim();
    if (!province || !ward || !street || street.length > 300)
      throw new BadRequestException('Invalid address');
    const lat = input.latitude ?? null;
    const lng = input.longitude ?? null;
    if (
      (lat === null) !== (lng === null) ||
      (lat !== null && (!Number.isFinite(lat) || lat < -90 || lat > 90)) ||
      (lng !== null && (!Number.isFinite(lng) || lng < -180 || lng > 180))
    )
      throw new BadRequestException('Invalid coordinates');
    const expires = lat === null ? null : new Date(Date.now() + 29 * 24 * 60 * 60 * 1000);
    const provinceName = `${province.type} ${province.name}`;
    const wardName = `${ward.type} ${ward.name}`;
    await this.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId}::uuid FOR UPDATE`;
      const rows = await tx.$queryRaw<
        { id: string; isDefault: boolean }[]
      >`SELECT id, is_default AS "isDefault" FROM user_addresses WHERE user_id = ${userId}::uuid ORDER BY is_default DESC, created_at ASC`;
      const existing = addressId
        ? rows.find((row) => row.id === addressId)
        : create
          ? undefined
          : rows[0];
      if (addressId && !existing) throw new NotFoundException('Address not found');
      const id = existing?.id ?? randomUUID();
      const name = input.recipientName?.trim() || null;
      const phone = input.recipientPhone?.trim() || null;
      if (existing) {
        await tx.$executeRaw`UPDATE user_addresses SET country = ${input.country}, recipient_name = ${name}, recipient_phone = ${phone}, province_code = ${province.code}, province_name = ${provinceName}, ward_code = ${ward.code}, ward_name = ${wardName}, street_address = ${street}, latitude = ${lat}, longitude = ${lng}, location_expires_at = CASE WHEN latitude IS NOT DISTINCT FROM ${lat} AND longitude IS NOT DISTINCT FROM ${lng} THEN location_expires_at ELSE ${expires} END, updated_at = NOW() WHERE id = ${id}::uuid AND user_id = ${userId}::uuid`;
      } else {
        await tx.$executeRaw`INSERT INTO user_addresses (id, user_id, country, recipient_name, recipient_phone, is_default, province_code, province_name, ward_code, ward_name, street_address, latitude, longitude, location_expires_at, updated_at) VALUES (${id}::uuid, ${userId}::uuid, ${input.country}, ${name}, ${phone}, ${rows.length === 0}, ${province.code}, ${provinceName}, ${ward.code}, ${wardName}, ${street}, ${lat}, ${lng}, ${expires}, NOW())`;
      }
      if (!rows.length || existing?.isDefault)
        await tx.user.update({ where: { id: userId }, data: { country: input.country } });
    });
    return create || addressId ? this.list(userId) : this.get(userId);
  }
  async setDefault(userId: string, addressId: string) {
    await this.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId}::uuid FOR UPDATE`;
      const rows = await tx.$queryRaw<
        { country: string }[]
      >`SELECT country FROM user_addresses WHERE user_id = ${userId}::uuid AND id = ${addressId}::uuid`;
      if (!rows.length) throw new NotFoundException('Address not found');
      await tx.$executeRaw`UPDATE user_addresses SET is_default = false WHERE user_id = ${userId}::uuid AND is_default = true`;
      await tx.$executeRaw`UPDATE user_addresses SET is_default = true WHERE user_id = ${userId}::uuid AND id = ${addressId}::uuid`;
      await tx.user.update({ where: { id: userId }, data: { country: rows[0].country } });
    });
    return this.list(userId);
  }
  async remove(userId: string, addressId?: string) {
    await this.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId}::uuid FOR UPDATE`;
      const rows = await tx.$queryRaw<
        { id: string; isDefault: boolean; country: string }[]
      >`SELECT id, country, is_default AS "isDefault" FROM user_addresses WHERE user_id = ${userId}::uuid ORDER BY is_default DESC, created_at ASC`;
      const target = addressId ? rows.find((row) => row.id === addressId) : rows[0];
      if (!target) throw new NotFoundException('Address not found');
      await tx.$executeRaw`DELETE FROM user_addresses WHERE user_id = ${userId}::uuid AND id = ${target.id}::uuid`;
      if (target.isDefault) {
        const next = rows.find((row) => row.id !== target.id);
        if (next)
          await tx.$executeRaw`UPDATE user_addresses SET is_default = true WHERE user_id = ${userId}::uuid AND id = ${next.id}::uuid`;
        await tx.user.update({ where: { id: userId }, data: { country: next?.country ?? null } });
      }
    });
    return addressId ? this.list(userId) : { success: true };
  }
}
