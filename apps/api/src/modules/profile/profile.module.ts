import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import { ProfileController, ProfileImageGuard } from './profile.controller';
import { ProfileService } from './profile.service';
import { AddressService } from './address.service';
import { AddressController } from './address.controller';
import { VietmapService } from './vietmap.service';

@Module({
  imports: [AuthModule, InfrastructureModule],
  controllers: [ProfileController, AddressController],
  providers: [ProfileService, ProfileImageGuard, AddressService, VietmapService],
  exports: [ProfileService, AddressService],
})
export class ProfileModule {}
