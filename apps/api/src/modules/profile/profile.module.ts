import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import { ProfileController, ProfileImageGuard } from './profile.controller';
import { ProfileService } from './profile.service';

@Module({
  imports: [AuthModule, InfrastructureModule],
  controllers: [ProfileController],
  providers: [ProfileService, ProfileImageGuard],
})
export class ProfileModule {}
