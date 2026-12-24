import { Module } from '@nestjs/common';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import { AuthModule } from '../auth/auth.module';
import { ProfileModule } from '../profile/profile.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [InfrastructureModule, AuthModule, ProfileModule],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
