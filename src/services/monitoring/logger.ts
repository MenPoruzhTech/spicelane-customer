import { environment } from '@/config';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const SENSITIVE_PATTERNS = [
  /token/i,
  /password/i,
  /otp/i,
  /secret/i,
  /authorization/i,
  /api[_-]?key/i,
];

function isDevelopment(): boolean {
  return environment.appEnv === 'development';
}

function sanitize(data: unknown): unknown {
  if (typeof data === 'string') {
    return SENSITIVE_PATTERNS.some(pattern => pattern.test(data))
      ? '[REDACTED]'
      : data;
  }

  if (Array.isArray(data)) {
    return data.map(sanitize);
  }

  if (typeof data === 'object' && data !== null) {
    const sanitized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      sanitized[key] = SENSITIVE_PATTERNS.some(pattern => pattern.test(key))
        ? '[REDACTED]'
        : sanitize(value);
    }
    return sanitized;
  }

  return data;
}

function log(level: LogLevel, message: string, data?: unknown): void {
  if (!isDevelopment() && level === 'debug') {
    return;
  }

  const prefix = `[SpicyLane:${level.toUpperCase()}]`;
  const sanitizedData = data !== undefined ? sanitize(data) : undefined;

  switch (level) {
    case 'debug':
      console.debug(prefix, message, sanitizedData ?? '');
      break;
    case 'info':
      console.info(prefix, message, sanitizedData ?? '');
      break;
    case 'warn':
      console.warn(prefix, message, sanitizedData ?? '');
      break;
    case 'error':
      console.error(prefix, message, sanitizedData ?? '');
      break;
  }
}

export const logger = {
  debug: (message: string, data?: unknown) => log('debug', message, data),
  info: (message: string, data?: unknown) => log('info', message, data),
  warn: (message: string, data?: unknown) => log('warn', message, data),
  error: (message: string, data?: unknown) => log('error', message, data),
};
