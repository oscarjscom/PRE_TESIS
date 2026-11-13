import { supabase } from "../config/supabase.js";

export const PasswordResetTokenModel = {
  async create({ userId, tokenHash, expiresAt }) {
    const { error } = await supabase
      .from("password_reset_token")
      .insert({ user_id: userId, token_hash: tokenHash, expires_at: expiresAt });
    if (error) throw error;
  },

  /** Solo devuelve el token si es válido: no vencido y no usado ya. */
  async findValidByHash(tokenHash) {
    const { data, error } = await supabase
      .from("password_reset_token")
      .select("*")
      .eq("token_hash", tokenHash)
      .is("used_at", null)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async markUsed(id) {
    const { error } = await supabase
      .from("password_reset_token")
      .update({ used_at: new Date().toISOString() })
      .eq("id", id);
    if (error) throw error;
  },
};
