// Shared content checks. Never include matches in diagnostics.
export const SECRET_PATTERNS = [
  /\b(?:DB_PASS(?:WORD)?|SESSION_SECRET|TURNSTILE_SECRET_KEY|EMAIL_API_KEY|CLOUDFLARE_API_(?:TOKEN|KEY)|TEBEX_(?:PRIVATE_KEY|WEBHOOK_SECRET|PUBLIC_TOKEN)|(?:GOOGLE|DISCORD)_CLIENT_SECRET)\b["']?\s*[:=]\s*["']?[^\s"',;}{]{6,}/i,
  /\b(?:gh[pousr]_|github_pat_|AIza|AKIA)[\w-]{16,}/,
  /define\(\s*['"]DB_PASS['"]/,
  /\b(?:LEMONSQUEEZY|PADDLE|TEBEX|STRIPE|DISCORD|GOOGLE)_[A-Z_]*(?:SECRET|API_KEY|PRIVATE_KEY)\s*[=:]\s*['"]?[A-Za-z0-9_\-.]{12,}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}/, // bcrypt hash
  /\bsk_live_[A-Za-z0-9]{10,}/,
  /\bwhsec_[A-Za-z0-9]{10,}/,
  /\bpdl_(?:live|sdbx)_apikey_[A-Za-z0-9]{10,}/,
];
export const MAX_FILE_BYTES = 25 * 1024 * 1024;
