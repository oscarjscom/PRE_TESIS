import { supabase } from "../config/supabase.js";

export const UserModel = {
  /** Correos de las cuentas de administrador (a quienes llegan los avisos del panel). */
  async findCorreosDelPersonal() {
    const { data, error } = await supabase.from("user").select("email").eq("role", "administrador");
    if (error) throw error;
    return data.map((u) => u.email).filter(Boolean);
  },

  /**
   * Todas las cuentas, sin hashes de contraseña ni de DNI, para el panel de administración.
   * Si la migración de cuentas activas aún no se aplicó, `activo` no existe y se toma como true.
   */
  async findTodosPublicos() {
    const columnas = "id, name, email, phone, role, cargo, identidad_verificada, created_at";
    let { data, error } = await supabase
      .from("user")
      .select(`${columnas}, activo, desactivado_at`)
      .order("created_at", { ascending: false });
    if (error?.code === "42703") {
      ({ data, error } = await supabase.from("user").select(columnas).order("created_at", { ascending: false }));
    }
    if (error) throw error;
    return data.map((u) => ({ ...u, activo: u.activo ?? true, desactivado_at: u.desactivado_at ?? null }));
  },

  /** ¿La cuenta puede usarse? Sin la columna `activo` (migración pendiente) siempre sí; una cuenta que no existe, no. */
  async isActivo(id) {
    const { data, error } = await supabase.from("user").select("activo").eq("id", id).maybeSingle();
    if (error?.code === "42703") {
      const existe = await supabase.from("user").select("id").eq("id", id).maybeSingle();
      return Boolean(existe.data);
    }
    if (error) throw error;
    return Boolean(data) && data.activo !== false;
  },

  async setActivo(id, activo, porId) {
    const { error } = await supabase
      .from("user")
      .update({
        activo,
        desactivado_at: activo ? null : new Date().toISOString(),
        desactivado_by_id: activo ? null : (porId ?? null),
      })
      .eq("id", id);
    if (error) throw error;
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
