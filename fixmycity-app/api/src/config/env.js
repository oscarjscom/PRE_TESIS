import "dotenv/config";

export const env = {
  isTest: process.env.NODE_ENV === "test",
  port: process.env.PORT || 4000,
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3000",
  decolectaApiKey: process.env.DECOLECTA_API_KEY,
  dniHashSalt: process.env.DNI_HASH_SALT || "fixmycity-dev-salt",
  distritoObjetivo: process.env.DISTRITO_OBJETIVO || "Ate",
  geocodingUserAgent: process.env.GEOCODING_USER_AGENT || "FixMyCity-PreTesis/1.0",
};
