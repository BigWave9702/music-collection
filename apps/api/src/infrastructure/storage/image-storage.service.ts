import { Injectable, ServiceUnavailableException } from '@nestjs/common';

export type StoredImage = { fileId: string; url: string; filePath: string };
export type ImageFolder = 'avatars' | 'banners' | 'albums' | 'products' | 'reviews';

/** Server-side ImageKit adapter. Callers must validate content and authorize ownership. */
@Injectable()
export class ImageStorageService {
  private authorization(): string {
    const key = process.env.IMAGEKIT_PRIVATE_KEY;
    if (process.env.IMAGEKIT_ENABLED !== 'true' || !key)
      throw new ServiceUnavailableException('Image storage is not configured');
    return `Basic ${Buffer.from(`${key}:`).toString('base64')}`;
  }

  async upload(
    file: Buffer,
    fileName: string,
    folder: ImageFolder,
    mimeType: string,
  ): Promise<StoredImage> {
    const authorization = this.authorization();
    const form = new FormData();
    form.append('file', new Blob([new Uint8Array(file)], { type: mimeType }), fileName);
    form.append('fileName', fileName);
    form.append('folder', `/mcollection/mcollection-${folder}`);
    form.append('useUniqueFileName', 'true');
    let response: Response;
    try {
      response = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
        method: 'POST',
        headers: { Authorization: authorization },
        body: form,
        signal: AbortSignal.timeout(30000),
      });
    } catch {
      throw new ServiceUnavailableException('Image storage is unavailable');
    }
    if (!response.ok) throw new ServiceUnavailableException('Image upload failed');
    let result: Partial<StoredImage>;
    try {
      result = (await response.json()) as Partial<StoredImage>;
    } catch {
      throw new ServiceUnavailableException('Invalid image storage response');
    }
    if (!result.fileId || !result.url || !result.filePath)
      throw new ServiceUnavailableException('Invalid image storage response');
    return { fileId: result.fileId, url: result.url, filePath: result.filePath };
  }

  async delete(fileId: string): Promise<void> {
    const authorization = this.authorization();
    if (!/^[a-zA-Z0-9_-]+$/.test(fileId)) throw new Error('Invalid file ID');
    let response: Response;
    try {
      response = await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(fileId)}`, {
        method: 'DELETE',
        headers: { Authorization: authorization },
        signal: AbortSignal.timeout(30000),
      });
    } catch {
      throw new ServiceUnavailableException('Image storage is unavailable');
    }
    if (!response.ok) throw new ServiceUnavailableException('Image deletion failed');
  }
}
