import { Module } from '@nestjs/common';
import { RedisService } from './redis/redis.service';
import { KafkaService } from './kafka/kafka.service';
import { PrismaService } from './database/prisma.service';
@Module({
  providers: [RedisService, KafkaService, PrismaService],
  exports: [RedisService, KafkaService, PrismaService],
})
export class InfrastructureModule {}
