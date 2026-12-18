import { Module } from '@nestjs/common';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import { RegistrationController } from './registration.controller';
import { RegistrationService } from './registration.service';

@Module({
  imports: [InfrastructureModule],
  controllers: [RegistrationController],
  providers: [RegistrationService],
})
export class AuthModule {}
