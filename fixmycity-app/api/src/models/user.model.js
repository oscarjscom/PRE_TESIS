import { supabase } from "../config/supabase.js";

export const UserModel = {
  async findByEmail(email) {
    const { data, error } = await supabase
      .from("user")
      .select("*")
      .eq("email", email)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async findById(id) {
    const { data, error } = await supabase
      .from("user")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async create({ name, phone, email, passwordHash, role }) {
    const { data, error } = await supabase
      .from("user")
      .insert({ name, phone, email, password_hash: passwordHash, role })
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};
