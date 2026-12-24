import { Injectable, Logger, OnApplicationBootstrap, OnModuleDestroy } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';

const day = 24 * 60 * 60 * 1000;
export const sessionRetentionMs = 7 * day;

@Injectable()
export class SessionCleanupService implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(SessionCleanupService.name);
  private timer?: ReturnType<typeof setInterval>;
  private running = false;
  constructor(private readonly db: PrismaService) {}

  onApplicationBootstrap() {
    void this.run();
    this.timer = setInterval(() => void this.run(), day);
    this.timer.unref();
  }
  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  async cleanup(now = new Date()) {
    const cutoff = new Date(now.getTime() - sessionRetentionMs);
    return this.db.authSession.deleteMany({
      where: {
        OR: [{ revokedAt: { lte: cutoff } }, { revokedAt: null, expiresAt: { lte: cutoff } }],
      },
    });
  }

  private async run() {
    if (this.running) return;
    this.running = true;
    try {
      await this.cleanup();
    } catch {
      this.logger.error('Unable to clean up old sessions');
    } finally {
      this.running = false;
    }
  }
}
