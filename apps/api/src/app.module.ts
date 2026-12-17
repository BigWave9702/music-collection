import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './modules/health/health.module';
import { InfrastructureModule } from './infrastructure/infrastructure.module';

@Module({ imports: [ConfigModule.forRoot({ isGlobal: true }), InfrastructureModule, HealthModule] })
export class AppModule {}
