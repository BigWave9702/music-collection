import { Injectable, OnModuleDestroy } from '@nestjs/common';
import type { Transporter } from 'nodemailer';
import { createSmtpTransport } from './smtp.config';

@Injectable()
export class MailService implements OnModuleDestroy {
  private transport?: Transporter;

  async sendVerificationCode(to: string, code: string): Promise<void> {
    if (!/^\d{6}$/.test(code)) throw new Error('Verification code must contain six digits');
    this.transport ??= createSmtpTransport(process.env);
    const result = await this.transport.sendMail({
      from: process.env.SMTP_FROM,
      to,
      subject: 'Mã xác minh đăng ký Music Collection',
      text: `Mã xác minh đăng ký của bạn là: ${code}\nMã có hiệu lực trong 3 phút. Không chia sẻ mã này.`,
    });
    if (!result.accepted.length || result.rejected.length)
      throw new Error('SMTP did not accept the recipient');
  }

  onModuleDestroy() {
    this.transport?.close();
  }
}
