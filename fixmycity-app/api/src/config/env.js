import "dotenv/config";

export const env = {
  isTest: process.env.NODE_ENV === "test",
  port: process.env.PORT || 4000,
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  refreshTokenExpiresInDays: Number(process.env.REFRESH_TOKEN_EXPIRES_IN_DAYS) || 30,
  resetTokenExpiresInMinutes: Number(process.env.RESET_TOKEN_EXPIRES_IN_MINUTES) || 60,
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3000",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",
  brevoApiKey: process.env.BREVO_API_KEY,
  smtpHost: process.env.SMTP_HOST,
  smtpPort: Number(process.env.SMTP_PORT) || 587,
  smtpUser: process.env.SMTP_USER,
  smtpPass: process.env.SMTP_PASS,
  emailFrom: process.env.EMAIL_FROM || "FixMyCity Ate <no-responder@fixmycity.local>",
  decolectaApiKey: process.env.DECOLECTA_API_KEY,
  dniHashSalt: process.env.DNI_HASH_SALT || "fixmycity-dev-salt",
  distritoObjetivo: process.env.DISTRITO_OBJETIVO || "Ate",
  geocodingUserAgent: process.env.GEOCODING_USER_AGENT || "FixMyCity-PreTesis/1.0",
};
