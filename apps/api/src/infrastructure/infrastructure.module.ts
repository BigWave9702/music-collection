import { Module } from '@nestjs/common';
import { RedisService } from './redis/redis.service';
import { KafkaService } from './kafka/kafka.service';
import { PrismaService } from './database/prisma.service';
import { MailService } from './mail/mail.service';
@Module({
  providers: [RedisService, KafkaService, PrismaService, MailService],
  exports: [RedisService, KafkaService, PrismaService, MailService],
})
export class InfrastructureModule {}
