export const config = {
  server: {
    port: Number(process.env.PORT) || 3001,
    hostBind: process.env.HOST_BIND || '127.0.0.1',
  },

  rateLimit: {
    proxyRpm: Number(process.env.PROXY_RATE_LIMIT_RPM) || 120,
  },

  timeout: {
    default: Number(process.env.REQUEST_TIMEOUT_MS) || 15000,
    streaming: Number(process.env.STREAM_TIMEOUT_MS) || 120000,
    healthCheck: Number(process.env.HEALTH_CHECK_TIMEOUT_MS) || 10000,
    keyValidation: Number(process.env.KEY_VALIDATION_TIMEOUT_MS) || 10000,
  },

  retry: {
    maxAttempts: Number(process.env.MAX_RETRY_ATTEMPTS) || 20,
  },

  cleanup: {
    intervalMs: Number(process.env.CLEANUP_INTERVAL_MS) || 10 * 60 * 1000,
  },

  dashboard: {
    origins: (process.env.DASHBOARD_ORIGINS ?? '')
      .split(',')
      .map(origin => origin.trim())
      .filter(Boolean),
  },

  dev: {
    mode: process.env.DEV_MODE === 'true',
  },
};

export type Config = typeof config;
