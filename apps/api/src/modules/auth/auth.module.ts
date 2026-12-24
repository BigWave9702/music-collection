import { Module } from '@nestjs/common';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import { RegistrationController } from './registration.controller';
import { RegistrationService } from './registration.service';
import { LoginController } from './login.controller';
import { LoginService } from './login.service';
import { PasswordRecoveryController } from './password-recovery.controller';
import { PasswordRecoveryService } from './password-recovery.service';
import { GoogleAuthController } from './google-auth.controller';
import { GoogleAuthService } from './google-auth.service';
import { SessionCleanupService } from './session-cleanup.service';

@Module({
  imports: [InfrastructureModule],
  controllers: [
    RegistrationController,
    LoginController,
    PasswordRecoveryController,
    GoogleAuthController,
  ],
  providers: [
    RegistrationService,
    LoginService,
    PasswordRecoveryService,
    GoogleAuthService,
    SessionCleanupService,
  ],
  exports: [LoginService, RegistrationService],
})
export class AuthModule {}
