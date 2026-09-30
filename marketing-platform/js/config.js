// The ONLY thing to configure in the frontend: where your API Worker lives.
// Contains no secrets. All API keys live in Cloudflare Worker secrets.
export const CONFIG = {
  API_BASE: 'https://marketing-platform-api.REPLACE_SUBDOMAIN.workers.dev',
};
export const isConfigured = () => !/REPLACE_SUBDOMAIN/.test(CONFIG.API_BASE);
