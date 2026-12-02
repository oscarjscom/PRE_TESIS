import { supabase } from "../config/supabase.js";

// status_event guarda cada cambio de estado y cada "avance" que el personal
// municipal escribe sin necesariamente cambiar el estado (ver ReportsService.addNote).
// classification_correction se pide sin corrected_by_id: GET /api/reports es público y el
// servicio solo expone la fecha y el motivo de la última corrección (ver conCorreccion).
const CON_HISTORIAL =
  "*, status_event(id, status, note, date, performed_by_id), classification_correction(id, category, urgency, note, date)";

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
    let { data, error } = await supabase.from("report").insert(report).select().single();
    // Red de seguridad: si la migración 20261201000000_derivacion_y_lugares.sql todavía no se
    // aplicó en esta base, reintenta sin las columnas nuevas para que el vecino pueda reportar.
    if (error?.code === "PGRST204" || error?.code === "42703") {
      const { lugares_cercanos, urgencia_subida, ...sinNuevas } = report;
      ({ data, error } = await supabase.from("report").insert(sinNuevas).select().single());
    }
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

  /**
   * Guarda la categoría y urgencia que el personal fijó y deja el registro en
   * classification_correction (quién, cuándo y el motivo). Las columnas ai_* no se tocan:
   * son la sugerencia original y sirven para "Restaurar sugerencia".
   */
  async corregirClasificacion(id, { category, urgency, note }, performedById) {
    const { data: actual, error: findError } = await supabase
      .from("report")
      .select("id")
      .eq("id", id)
      .maybeSingle();
    if (findError) throw findError;
    if (!actual) return null;
    const { error: updateError } = await supabase
      .from("report")
      .update({ category, current_urgency: urgency })
      .eq("id", id);
    if (updateError) throw updateError;
    const { error: correctionError } = await supabase.from("classification_correction").insert({
      report_id: id,
      corrected_by_id: performedById ?? null,
      category,
      urgency,
      note: note ?? null,
    });
    if (correctionError) throw correctionError;
    return this.findById(id);
  },

  /**
   * Confirma o cambia la entidad a la que se deriva el reporte (municipalidad, Sedapal o Luz del Sur),
   * con la fecha, quién lo hizo y una nota de coordinación que solo ve el personal.
   */
  async derivar(id, { entidad, note }, performedById) {
    const { data, error } = await supabase
      .from("report")
      .update({
        entidad_responsable: entidad,
        derivado_at: new Date().toISOString(),
        derivado_by_id: performedById ?? null,
        nota_derivacion: note ?? null,
      })
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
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
