type Environment = Record<string, unknown>;

export function validateEnvironment(config: Environment): Environment {
  const errors: string[] = [];
  const nodeEnv = String(config.NODE_ENV ?? 'development');
  if (!['development', 'test', 'production'].includes(nodeEnv))
    errors.push('NODE_ENV không hợp lệ');
  const port = Number(config.PORT ?? 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) errors.push('PORT phải từ 1 đến 65535');

  function validateUrl(name: string, protocols: string[], required: boolean) {
    const value = config[name];
    if (!value) {
      if (required) errors.push(`${name} bắt buộc`);
      return;
    }
    try {
      const url = new URL(String(value));
      if (!protocols.includes(url.protocol) || !url.hostname) throw new Error('invalid');
    } catch {
      errors.push(`${name} không phải URL hợp lệ`);
    }
  }

  validateUrl('DATABASE_URL', ['postgres:', 'postgresql:'], true);
  validateUrl('REDIS_URL', ['redis:', 'rediss:'], false);
  const smtpEnabled = String(config.SMTP_ENABLED ?? 'false');
  if (!['true', 'false'].includes(smtpEnabled)) errors.push('SMTP_ENABLED phải là true hoặc false');
  if (smtpEnabled === 'true') {
    const smtpPort = Number(config.SMTP_PORT);
    if (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535)
      errors.push('SMTP_PORT không hợp lệ');
    if (!['true', 'false'].includes(String(config.SMTP_SECURE)))
      errors.push('SMTP_SECURE phải là true hoặc false');
    for (const name of ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASSWORD', 'SMTP_FROM']) {
      if (typeof config[name] !== 'string' || !String(config[name]).trim())
        errors.push(`${name} bắt buộc khi bật SMTP`);
    }
  }
  const origins = String(
    config.CORS_ORIGINS ?? (nodeEnv === 'production' ? '' : 'http://localhost:5173'),
  );
  if (!origins.trim()) errors.push('CORS_ORIGINS bắt buộc');
  for (const origin of origins.split(',')) {
    try {
      const parsed = new URL(origin.trim());
      if (!['http:', 'https:'].includes(parsed.protocol) || parsed.origin !== origin.trim())
        throw new Error('invalid');
    } catch {
      errors.push('CORS_ORIGINS phải là danh sách origin HTTP(S) hợp lệ');
      break;
    }
  }
  if (errors.length) throw new Error(`Cấu hình môi trường không hợp lệ: ${errors.join('; ')}`);
  return { ...config, NODE_ENV: nodeEnv, PORT: port, CORS_ORIGINS: origins };
}
