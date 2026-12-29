import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';

@Injectable()
export class VietmapService {
  private async request(path: string, params: Record<string, string>): Promise<unknown> {
    const key = process.env.VIETMAP_API_KEY?.trim();
    if (!key) throw new ServiceUnavailableException('Address search is not configured');
    const url = new URL(`https://maps.vietmap.vn/api/${path}/v4`);
    url.search = new URLSearchParams({ apikey: key, ...params }).toString();
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(8000),
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error('Upstream request failed');
      return await response.json();
    } catch {
      throw new BadGatewayException('Address search is unavailable');
    }
  }

  async search(query: string) {
    const text = typeof query === 'string' ? query.trim() : '';
    if (text.length < 2 || text.length > 200) throw new BadRequestException('Invalid search query');
    const result = await this.request('autocomplete', { text, display_type: '1' });
    if (!Array.isArray(result)) throw new BadGatewayException('Invalid address search response');
    return {
      suggestions: result
        .slice(0, 10)
        .flatMap((item) =>
          typeof item?.ref_id === 'string' && typeof item?.display === 'string'
            ? [{ id: item.ref_id, label: item.display }]
            : [],
        ),
    };
  }

  async place(id: string) {
    if (typeof id !== 'string' || id.length > 500 || !/^(auto|geocode):[a-zA-Z0-9_-]+$/.test(id))
      throw new BadRequestException('Invalid place identifier');
    const result = (await this.request('place', { refid: id })) as Record<string, unknown>;
    if (
      !result ||
      typeof result.lat !== 'number' ||
      typeof result.lng !== 'number' ||
      !Number.isFinite(result.lat) ||
      !Number.isFinite(result.lng) ||
      Math.abs(result.lat) > 90 ||
      Math.abs(result.lng) > 180
    )
      throw new BadGatewayException('Invalid place response');
    return { lat: result.lat, lng: result.lng };
  }

  async reverse(latitude: string, longitude: string) {
    const parseCoordinate = (value: string, limit: number) => {
      if (typeof value !== 'string' || !/^-?\d+(?:\.\d+)?$/.test(value))
        throw new BadRequestException('Invalid coordinates');
      const number = Number(value);
      if (!Number.isFinite(number) || Math.abs(number) > limit)
        throw new BadRequestException('Invalid coordinates');
      return number;
    };
    const lat = parseCoordinate(latitude, 90);
    const lng = parseCoordinate(longitude, 180);
    const result = await this.request('reverse', {
      lat: String(lat),
      lng: String(lng),
      display_type: '1',
    });
    if (!Array.isArray(result)) throw new BadGatewayException('Invalid reverse geocoding response');
    const item = result.find((value) => typeof value?.name === 'string' && value.name.trim());
    if (!item) return { streetAddress: null, province: null, ward: null };
    const boundaries = Array.isArray(item.boundaries) ? item.boundaries : [];
    const boundary = (type: number) => {
      const unit = boundaries.find(
        (value: { type?: unknown; full_name?: unknown }) =>
          value?.type === type && typeof value.full_name === 'string',
      );
      return typeof unit?.full_name === 'string' ? unit.full_name : null;
    };
    const streetAddress = item.name.trim();
    if (streetAddress.length > 300)
      throw new BadGatewayException('Invalid reverse geocoding response');
    return { streetAddress, province: boundary(0), ward: boundary(2) };
  }
}
