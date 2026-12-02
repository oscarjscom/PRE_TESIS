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

  /**
   * Reclama un resumen programado: pone `campo` en la fecha actual SOLO si nunca se mandó o se mandó hace más
   * de `cadaMs`. Es un UPDATE condicional, así que si llegan varias peticiones a la vez, gana una sola.
   * Devuelve { ok, previo }; `previo` sirve para devolver el reclamo si el envío falla.
   */
  async reclamar(campo, cadaMs) {
    const actual = await this.get();
    const limite = new Date(Date.now() - cadaMs).toISOString();
    const { data, error } = await supabase
      .from("settings")
      .update({ [campo]: new Date().toISOString() })
      .eq("id", actual.id)
      .or(`${campo}.is.null,${campo}.lt.${limite}`)
      .select("id");
    if (error) throw error;
    return { ok: data.length > 0, previo: actual[campo] ?? null };
  },

  /** Deshace un reclamo (el resumen no se pudo enviar). */
  async devolverReclamo(campo, previo) {
    const actual = await this.get();
    const { error } = await supabase.from("settings").update({ [campo]: previo }).eq("id", actual.id);
    if (error) throw error;
  },
};
