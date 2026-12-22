import { Injectable, OnModuleDestroy } from '@nestjs/common';
import type { Transporter } from 'nodemailer';
import { createSmtpTransport } from './smtp.config';
import { join } from 'path';
import { EMAIL_LOGO_CID, renderEmail } from './email-template';

@Injectable()
export class MailService implements OnModuleDestroy {
  private transport?: Transporter;

  async sendVerificationCode(to: string, code: string): Promise<void> {
    if (!/^\d{6}$/.test(code)) throw new Error('Verification code must contain six digits');
    const message = renderEmail({
      title: 'Xác minh email đăng ký',
      greeting: 'Xin chào bạn,',
      description:
        'Cảm ơn bạn đã đăng ký MCollection. Hãy nhập mã dưới đây để xác minh địa chỉ email và hoàn tất đăng ký:',
      code,
      details: 'Mã xác minh có hiệu lực trong 3 phút.',
      warning:
        'Nếu bạn không yêu cầu đăng ký tài khoản, hãy bỏ qua email này. Không chia sẻ mã xác minh với bất kỳ ai.',
    });
    await this.send(to, 'Mã xác minh đăng ký MCollection', message);
  }

  async sendPasswordResetLink(to: string, url: string): Promise<void> {
    const message = renderEmail({
      title: 'Đặt lại mật khẩu',
      greeting: 'Xin chào bạn,',
      description: 'Chúng tôi nhận được yêu cầu đặt lại mật khẩu tài khoản MCollection của bạn.',
      action: { label: 'Đặt lại mật khẩu', url },
      details: 'Liên kết chỉ sử dụng một lần và có hiệu lực trong 15 phút.',
      warning:
        'Nếu bạn không yêu cầu thay đổi mật khẩu, hãy bỏ qua email này và không chia sẻ liên kết với bất kỳ ai.',
    });
    await this.send(to, 'Đặt lại mật khẩu MCollection', message);
  }

  private async send(
    to: string,
    subject: string,
    message: { html: string; text: string },
  ): Promise<void> {
    this.transport ??= createSmtpTransport(process.env);
    const result = await this.transport.sendMail({
      from: process.env.SMTP_FROM,
      to,
      subject,
      ...message,
      attachments: [
        {
          filename: 'mcollection-logo.png',
          path: join(__dirname, 'assets', 'logo.png'),
          cid: EMAIL_LOGO_CID,
          contentType: 'image/png',
        },
      ],
    });
    if (!result.accepted.length || result.rejected.length)
      throw new Error('SMTP did not accept the recipient');
  }

  onModuleDestroy() {
    this.transport?.close();
  }
}
