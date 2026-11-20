import { supabase } from "../config/supabase.js";

// La tabla "settings" es singleton: la migración inserta exactamente una fila
// y nunca se borra. PostgREST exige un WHERE en todo UPDATE, así que se filtra
// por el id real de esa única fila.
export const SettingsModel = {
  async get() {
    const { data, error } = await supabase.from("settings").select("*").limit(1).maybeSingle();
    if (error) throw error;
    return data;
  },

  async update(cambios) {
    const actual = await this.get();
    const { data, error } = await supabase
      .from("settings")
      .update({ ...cambios, updated_at: new Date().toISOString() })
      .eq("id", actual.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};
