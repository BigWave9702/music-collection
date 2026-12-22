type Environment = Record<string, unknown>;

export function validateEnvironment(config: Environment): Environment {
  const errors: string[] = [];
  const nodeEnv = String(config.NODE_ENV ?? 'development');
  if (!['development', 'test', 'production'].includes(nodeEnv))
    errors.push('NODE_ENV không hợp lệ');
  const port = Number(config.PORT ?? 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) errors.push('PORT phải từ 1 đến 65535');
  for (const name of ['AUTH_SESSION_SECONDS', 'AUTH_REMEMBER_SESSION_SECONDS']) {
    if (
      config[name] !== undefined &&
      (!Number.isInteger(Number(config[name])) ||
        Number(config[name]) < 60 ||
        Number(config[name]) > 31536000)
    )
      errors.push(`${name} phải từ 60 đến 31536000 giây`);
  }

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
  const googleEnabled = String(config.GOOGLE_AUTH_ENABLED ?? 'false');
  if (!['true', 'false'].includes(googleEnabled))
    errors.push('GOOGLE_AUTH_ENABLED must be true or false');
  if (googleEnabled === 'true') {
    for (const key of ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET'])
      if (typeof config[key] !== 'string' || !String(config[key]).trim())
        errors.push(`${key} is required`);
    validateUrl(
      'GOOGLE_REDIRECT_URI',
      nodeEnv === 'production' ? ['https:'] : ['http:', 'https:'],
      true,
    );
  }
  const imagekitEnabled = String(config.IMAGEKIT_ENABLED ?? 'false');
  if (!['true', 'false'].includes(imagekitEnabled))
    errors.push('IMAGEKIT_ENABLED must be true or false');
  if (imagekitEnabled === 'true') {
    if (typeof config.IMAGEKIT_PRIVATE_KEY !== 'string' || !config.IMAGEKIT_PRIVATE_KEY.trim())
      errors.push('IMAGEKIT_PRIVATE_KEY is required');
    validateUrl('IMAGEKIT_URL_ENDPOINT', ['https:'], true);
  }
  if (nodeEnv === 'production' && !config.WEB_ORIGIN)
    errors.push('WEB_ORIGIN is required in production');
  if (config.WEB_ORIGIN) {
    try {
      const origin = String(config.WEB_ORIGIN);
      const parsed = new URL(origin);
      if (
        !['http:', 'https:'].includes(parsed.protocol) ||
        parsed.origin !== origin ||
        (nodeEnv === 'production' && parsed.protocol !== 'https:')
      )
        throw new Error('invalid');
    } catch {
      errors.push('WEB_ORIGIN must be a valid web origin');
    }
  }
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
