export const APP_CONFIG = {
  ADMIN_EMAIL: import.meta.env.VITE_ADMIN_EMAIL || 'admin@enterprise-app.com',
  COUNTRY_CODE: 'IN',
  INACTIVITY_TIMEOUT_MS: 60 * 60 * 1000,
  TOKEN_REFRESH_INTERVAL_MS: 14 * 60 * 1000,
};
