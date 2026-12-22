import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { ImageStorageService } from '../../infrastructure/storage/image-storage.service';

type Update = {
  displayName?: string;
  gender?: string | null;
  dateOfBirth?: string | null;
  country?: string | null;
  phone?: string | null;
  socialUrl?: string | null;
};
export type ProfileImageFile = { buffer: Buffer; mimetype: string };
export type NotificationPreferences = {
  emailOnFollow: boolean;
  emailOnReply: boolean;
  emailOnMention: boolean;
  emailProductNews: boolean;
};
const defaultNotifications: NotificationPreferences = {
  emailOnFollow: false,
  emailOnReply: false,
  emailOnMention: false,
  emailProductNews: false,
};
const select = {
  id: true,
  displayName: true,
  email: true,
  gender: true,
  dateOfBirth: true,
  country: true,
  phone: true,
  socialUrl: true,
  avatarUrl: true,
  bannerUrl: true,
} as const;
@Injectable()
export class ProfileService {
  private readonly logger = new Logger(ProfileService.name);
  constructor(
    private readonly db: PrismaService,
    private readonly images: ImageStorageService,
  ) {}
  async get(id: string) {
    return { profile: await this.db.user.findUniqueOrThrow({ where: { id }, select }) };
  }
  async getNotifications(id: string) {
    const rows = await this.db.$queryRaw<
      NotificationPreferences[]
    >`SELECT email_on_follow AS "emailOnFollow", email_on_reply AS "emailOnReply", email_on_mention AS "emailOnMention", email_product_news AS "emailProductNews" FROM notification_preferences WHERE user_id = ${id}::uuid`;
    return { preferences: rows[0] ?? defaultNotifications };
  }
  async updateNotifications(id: string, input: Partial<NotificationPreferences>) {
    if (!Object.values(input).some((value) => value !== undefined))
      throw new BadRequestException('No preferences supplied');
    const rows = await this.db.$queryRaw<NotificationPreferences[]>`
      INSERT INTO notification_preferences (user_id, email_on_follow, email_on_reply, email_on_mention, email_product_news)
      VALUES (${id}::uuid, COALESCE(${input.emailOnFollow ?? null}::boolean, false), COALESCE(${input.emailOnReply ?? null}::boolean, false), COALESCE(${input.emailOnMention ?? null}::boolean, false), COALESCE(${input.emailProductNews ?? null}::boolean, false))
      ON CONFLICT (user_id) DO UPDATE SET
        email_on_follow = COALESCE(${input.emailOnFollow ?? null}::boolean, notification_preferences.email_on_follow),
        email_on_reply = COALESCE(${input.emailOnReply ?? null}::boolean, notification_preferences.email_on_reply),
        email_on_mention = COALESCE(${input.emailOnMention ?? null}::boolean, notification_preferences.email_on_mention),
        email_product_news = COALESCE(${input.emailProductNews ?? null}::boolean, notification_preferences.email_product_news)
      RETURNING email_on_follow AS "emailOnFollow", email_on_reply AS "emailOnReply", email_on_mention AS "emailOnMention", email_product_news AS "emailProductNews"`;
    return { preferences: rows[0] };
  }
  async update(id: string, input: Update) {
    if (input.displayName !== undefined && !input.displayName.trim())
      throw new BadRequestException('Invalid name');
    if (input.dateOfBirth) {
      const date = new Date(`${input.dateOfBirth}T00:00:00.000Z`);
      if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== input.dateOfBirth ||
        input.dateOfBirth > new Date().toISOString().slice(0, 10)
      )
        throw new BadRequestException('Invalid date');
    }
    if (input.socialUrl) {
      try {
        const url = new URL(input.socialUrl);
        if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) throw new Error();
      } catch {
        throw new BadRequestException('Invalid social URL');
      }
    }
    const data = {
      ...input,
      ...(input.displayName !== undefined ? { displayName: input.displayName.trim() } : {}),
      ...(input.dateOfBirth !== undefined
        ? { dateOfBirth: input.dateOfBirth ? new Date(`${input.dateOfBirth}T00:00:00.000Z`) : null }
        : {}),
    };
    return { profile: await this.db.user.update({ where: { id }, data, select }) };
  }
  async uploadImage(id: string, kind: string, file?: ProfileImageFile) {
    if (
      !['avatar', 'banner'].includes(kind) ||
      !file?.buffer?.length ||
      file.buffer.length > 5 * 1024 * 1024
    )
      throw new BadRequestException('Invalid image');
    const data = file.buffer;
    const jpeg = data.length > 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
    const png =
      data.length >= 8 &&
      data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    const webp =
      data.length >= 12 &&
      data.toString('ascii', 0, 4) === 'RIFF' &&
      data.toString('ascii', 8, 12) === 'WEBP';
    const type = jpeg ? 'image/jpeg' : png ? 'image/png' : webp ? 'image/webp' : '';
    if (!type || type !== file.mimetype)
      throw new BadRequestException('Only JPEG, PNG and WebP images are supported');
    const ext = jpeg ? 'jpg' : png ? 'png' : 'webp';
    const uploaded = await this.images.upload(
      data,
      `mcollection-${kind}-${randomUUID()}.${ext}`,
      kind === 'avatar' ? 'avatars' : 'banners',
      type,
    );
    try {
      const imageData =
        kind === 'avatar'
          ? { avatarUrl: uploaded.url, avatarFileId: uploaded.fileId }
          : { bannerUrl: uploaded.url, bannerFileId: uploaded.fileId };
      return { profile: await this.db.user.update({ where: { id }, data: imageData, select }) };
    } catch (error) {
      try {
        await this.images.delete(uploaded.fileId);
      } catch {
        this.logger.warn('Could not clean up an uploaded image after database failure');
      }
      throw error;
    }
  }
}
