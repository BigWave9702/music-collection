import { Body, Controller, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { IsEmail, IsString, Length, Matches, MaxLength, MinLength } from 'class-validator';
import { RegistrationService } from './registration.service';

class RegisterDto {
  @IsString() @Length(1, 100) displayName!: string;
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @MinLength(8) @MaxLength(128) password!: string;
}
class RequestDto {
  @IsString() @Matches(/^[a-f0-9]{64}$/) registrationSecret!: string;
}
class VerifyDto extends RequestDto {
  @IsString() @Matches(/^\d{6}$/) code!: string;
}

@Controller('auth')
export class RegistrationController {
  constructor(private readonly registration: RegistrationService) {}
  @Post('register')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  register(@Body() body: RegisterDto) {
    return this.registration.register(body);
  }
  @Post('email-verification')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  verify(@Body() body: VerifyDto) {
    return this.registration.verify(body.registrationSecret, body.code);
  }
  @Post('email-verification/resend')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  resend(@Body() body: RequestDto) {
    return this.registration.resend(body.registrationSecret);
  }
}
