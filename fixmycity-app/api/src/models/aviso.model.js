import { supabase } from "../config/supabase.js";

export const AvisoModel = {
  async findAll() {
    const { data, error } = await supabase.from("aviso").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },

  async create({ tipo, titulo, mensaje }) {
    const { data, error } = await supabase.from("aviso").insert({ tipo, titulo, mensaje }).select().single();
    if (error) throw error;
    return data;
  },
};
