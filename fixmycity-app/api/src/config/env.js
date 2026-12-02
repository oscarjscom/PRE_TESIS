import "dotenv/config";

export const env = {
  isTest: process.env.NODE_ENV === "test",
  port: process.env.PORT || 4000,
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  supabaseStorageBucket: process.env.SUPABASE_STORAGE_BUCKET || "report-photos",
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
  // Servidores públicos de Overpass (OpenStreetMap), separados por coma. Se consultan a la vez
  // y vale el primero que responda: los públicos se saturan seguido.
  overpassUrls: (
    process.env.OVERPASS_URL ||
    "https://overpass-api.de/api/interpreter,https://overpass.kumi.systems/api/interpreter"
  )
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean),
  // Análisis de la foto con IA (CLIP local, gratis). Apagado por defecto; ver vision.service.js.
  visionHabilitada: process.env.VISION_HABILITADA === "true",
  visionCacheDir: process.env.VISION_CACHE_DIR || "./.cache-vision",
  // A quién se mandan los avisos por correo (urgentes, vencidos, resumen semanal). Si está vacío, a las cuentas de
  // administrador. Separados por coma. Ver alerts.service.js.
  alertasDestinatarios: (process.env.ALERTAS_DESTINATARIOS || "")
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean),
  // Cuántos proxies hay delante de la API (en Vercel, uno). Con 1, la IP del cliente sale de X-Forwarded-For y los
  // límites de uso (rate limit) se cuentan POR CLIENTE; con 0 (API expuesta directo, sin proxy) se usa la IP de la conexión.
  trustProxy: process.env.TRUST_PROXY === undefined || process.env.TRUST_PROXY === "" ? 1 : Number(process.env.TRUST_PROXY) || 0,
  geocodingUserAgent: process.env.GEOCODING_USER_AGENT || "FixMyCity-PreTesis/1.0",
};
