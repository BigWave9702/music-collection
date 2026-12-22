import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { PasswordRecoveryService } from './password-recovery.service';

class ForgotPasswordDto {
  @ApiProperty({ example: 'user@example.com' }) @IsEmail() @MaxLength(254) email!: string;
}
class ResetPasswordDto {
  @ApiProperty({ description: 'One-time token from the email link' })
  @IsString()
  @Matches(/^[a-f0-9]{64}$/)
  token!: string;
  @ApiProperty({
    minLength: 8,
    maxLength: 15,
    description: 'Uppercase, lowercase, number and special character; no whitespace',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(15)
  @Matches(/^\S+$/u)
  @Matches(/[a-z]/)
  @Matches(/[A-Z]/)
  @Matches(/[0-9]/)
  @Matches(/[\p{P}\p{S}]/u)
  password!: string;
}
@ApiTags('Authentication')
@Controller('auth')
export class PasswordRecoveryController {
  constructor(private readonly recovery: PasswordRecoveryService) {}
  @Post('forgot-password')
  @ApiOperation({ summary: 'Request a password reset email' })
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  request(@Body() body: ForgotPasswordDto) {
    return this.recovery.request(body.email);
  }

  @Post('reset-password')
  @ApiOperation({ summary: 'Reset password using a one-time token' })
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  reset(@Body() body: ResetPasswordDto) {
    return this.recovery.reset(body.token, body.password);
  }
}
