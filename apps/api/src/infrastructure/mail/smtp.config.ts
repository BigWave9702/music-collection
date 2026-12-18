import { createTransport, type Transporter } from 'nodemailer';

export function createSmtpTransport(env: NodeJS.ProcessEnv): Transporter {
  if (env.SMTP_ENABLED !== 'true') throw new Error('SMTP is disabled');
  const port = Number(env.SMTP_PORT);
  if (
    !env.SMTP_HOST ||
    !env.SMTP_USER ||
    !env.SMTP_PASSWORD ||
    !env.SMTP_FROM ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    !['true', 'false'].includes(env.SMTP_SECURE ?? '')
  ) {
    throw new Error('SMTP configuration is incomplete or invalid');
  }
  const secure = env.SMTP_SECURE === 'true';
  return createTransport({
    host: env.SMTP_HOST,
    port,
    secure,
    requireTLS: !secure,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
    connectionTimeout: 15_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
}
