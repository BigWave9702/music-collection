import {
  BadGatewayException,
  BadRequestException,
  Injectable,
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
  async get(userId: string) {
    const [user, rows] = await Promise.all([
      this.db.user.findUniqueOrThrow({ where: { id: userId }, select: { country: true } }),
      this.db.$queryRaw<
        Record<string, unknown>[]
      >`SELECT province_code AS "provinceCode", province_name AS "provinceName", ward_code AS "wardCode", ward_name AS "wardName", street_address AS "streetAddress", CASE WHEN location_expires_at > NOW() THEN latitude ELSE NULL END AS latitude, CASE WHEN location_expires_at > NOW() THEN longitude ELSE NULL END AS longitude, CASE WHEN location_expires_at > NOW() THEN location_expires_at ELSE NULL END AS "locationExpiresAt" FROM user_addresses WHERE user_id = ${userId}::uuid`,
    ]);
    return {
      country: user.country,
      address: rows[0] ? { ...rows[0], country: user.country } : null,
    };
  }
  async save(userId: string, input: AddressInput) {
    if (typeof input.country !== 'string' || !/^[A-Z]{2}$/.test(input.country))
      throw new BadRequestException('Invalid country');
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
      await tx.user.update({ where: { id: userId }, data: { country: input.country } });
      await tx.$executeRaw`INSERT INTO user_addresses (id, user_id, province_code, province_name, ward_code, ward_name, street_address, latitude, longitude, location_expires_at, updated_at) VALUES (${randomUUID()}::uuid, ${userId}::uuid, ${province.code}, ${provinceName}, ${ward.code}, ${wardName}, ${street}, ${lat}, ${lng}, ${expires}, NOW()) ON CONFLICT (user_id) DO UPDATE SET province_code = EXCLUDED.province_code, province_name = EXCLUDED.province_name, ward_code = EXCLUDED.ward_code, ward_name = EXCLUDED.ward_name, street_address = EXCLUDED.street_address, latitude = EXCLUDED.latitude, longitude = EXCLUDED.longitude, location_expires_at = CASE WHEN user_addresses.latitude IS NOT DISTINCT FROM EXCLUDED.latitude AND user_addresses.longitude IS NOT DISTINCT FROM EXCLUDED.longitude THEN user_addresses.location_expires_at ELSE EXCLUDED.location_expires_at END, updated_at = NOW()`;
    });
    return this.get(userId);
  }
  async remove(userId: string) {
    await this.db.$transaction(async (tx) => {
      await tx.$executeRaw`DELETE FROM user_addresses WHERE user_id = ${userId}::uuid`;
      await tx.user.update({ where: { id: userId }, data: { country: null } });
    });
    return { success: true };
  }
}
