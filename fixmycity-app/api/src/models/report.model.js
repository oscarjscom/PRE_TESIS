import { supabase } from "../config/supabase.js";

// status_event guarda cada cambio de estado y cada "avance" que el personal
// municipal escribe sin necesariamente cambiar el estado (ver ReportsService.addNote).
const CON_HISTORIAL = "*, status_event(id, status, note, date, performed_by_id)";

function ordenarPorFecha(query) {
  return query.order("date", { ascending: true, referencedTable: "status_event" });
}

export const ReportModel = {
  async findAll() {
    const { data, error } = await ordenarPorFecha(
      supabase.from("report").select(CON_HISTORIAL).order("created_at", { ascending: false }),
    );
    if (error) throw error;
    return data;
  },

  async findById(id) {
    const { data, error } = await ordenarPorFecha(
      supabase.from("report").select(CON_HISTORIAL).eq("id", id),
    ).maybeSingle();
    if (error) throw error;
    return data;
  },

  async create(report) {
    const { data, error } = await supabase.from("report").insert(report).select().single();
    if (error) throw error;
    const { error: eventError } = await supabase
      .from("status_event")
      .insert({ report_id: data.id, status: data.status, performed_by_id: report.reporter_id ?? null });
    if (eventError) throw eventError;
    return this.findById(data.id);
  },

  async updateStatus(id, status, performedById) {
    const { data, error } = await supabase
      .from("report")
      .update({ status })
      .eq("id", id)
      .select()
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    const { error: eventError } = await supabase
      .from("status_event")
      .insert({ report_id: id, status, performed_by_id: performedById ?? null });
    if (eventError) throw eventError;
    return this.findById(id);
  },

  /** Reportes no resueltos, con lo mínimo para buscar posibles duplicados (ver duplicates.service.js). */
  async findActivosParaDuplicados() {
    const { data, error } = await supabase
      .from("report")
      .select("id, folio, category, lat, lng")
      .neq("status", "Resuelto");
    if (error) throw error;
    return data;
  },

  /**
   * Marca el reporte como visto por el personal municipal, solo la primera vez
   * (idempotente: si ya tenía visto_at, no lo pisa ni cambia quién lo vio).
   */
  async marcarVisto(id, performedById) {
    const { data: actual, error: findError } = await supabase
      .from("report")
      .select("id, visto_at")
      .eq("id", id)
      .maybeSingle();
    if (findError) throw findError;
    if (!actual) return null;
    if (!actual.visto_at) {
      const { error: updateError } = await supabase
        .from("report")
        .update({ visto_at: new Date().toISOString(), visto_by_id: performedById ?? null })
        .eq("id", id);
      if (updateError) throw updateError;
    }
    return this.findById(id);
  },

  /** Agrega una nota de avance sin cambiar el estado actual del reporte. */
  async addNote(id, note, performedById) {
    const { data: actual, error: findError } = await supabase
      .from("report")
      .select("id, status")
      .eq("id", id)
      .maybeSingle();
    if (findError) throw findError;
    if (!actual) return null;
    const { error: eventError } = await supabase
      .from("status_event")
      .insert({ report_id: id, status: actual.status, note, performed_by_id: performedById ?? null });
    if (eventError) throw eventError;
    return this.findById(id);
  },
};
