import { supabase } from "../config/supabase.js";

export const RefreshTokenModel = {
  async create({ userId, tokenHash, expiresAt }) {
    const { error } = await supabase
      .from("refresh_token")
      .insert({ user_id: userId, token_hash: tokenHash, expires_at: expiresAt });
    if (error) throw error;
  },

  /** Solo devuelve el token si es válido: no vencido y no revocado/usado ya. */
  async findValidByHash(tokenHash) {
    const { data, error } = await supabase
      .from("refresh_token")
      .select("*")
      .eq("token_hash", tokenHash)
      .is("revoked_at", null)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async revokeByHash(tokenHash) {
    const { error } = await supabase
      .from("refresh_token")
      .update({ revoked_at: new Date().toISOString() })
      .eq("token_hash", tokenHash);
    if (error) throw error;
  },

  /** Al restablecer la contraseña, cualquier sesión abierta en otro dispositivo queda cerrada. */
  async revokeAllForUser(userId) {
    const { error } = await supabase
      .from("refresh_token")
      .update({ revoked_at: new Date().toISOString() })
      .eq("user_id", userId)
      .is("revoked_at", null);
    if (error) throw error;
  },
};
