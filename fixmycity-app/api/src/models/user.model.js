import { supabase } from "../config/supabase.js";

export const UserModel = {
  /** Correos de las cuentas de administrador (a quienes llegan los avisos del panel). */
  async findCorreosDelPersonal() {
    const { data, error } = await supabase.from("user").select("email").eq("role", "administrador");
    if (error) throw error;
    return data.map((u) => u.email).filter(Boolean);
  },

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

  async findByDniHash(dniHash) {
    const { data, error } = await supabase
      .from("user")
      .select("*")
      .eq("dni_hash", dniHash)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async create({ name, phone, email, passwordHash, role, dniHash, identidadVerificada, nombreReniec, verificadoAt }) {
    const { data, error } = await supabase
      .from("user")
      .insert({
        name,
        phone,
        email,
        password_hash: passwordHash,
        role,
        dni_hash: dniHash ?? null,
        identidad_verificada: identidadVerificada ?? "pendiente",
        nombre_reniec: nombreReniec ?? null,
        verificado_at: verificadoAt ?? null,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updatePassword(id, passwordHash) {
    const { error } = await supabase.from("user").update({ password_hash: passwordHash }).eq("id", id);
    if (error) throw error;
  },

  async updateCargo(id, cargo) {
    const { data, error } = await supabase.from("user").update({ cargo }).eq("id", id).select().single();
    if (error) throw error;
    return data;
  },

  async updateVerification(id, { dniHash, identidadVerificada, nombreReniec, verificadoAt }) {
    const { data, error } = await supabase
      .from("user")
      .update({
        dni_hash: dniHash ?? null,
        identidad_verificada: identidadVerificada,
        nombre_reniec: nombreReniec ?? null,
        verificado_at: verificadoAt ?? null,
      })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};
