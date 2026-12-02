import { supabase } from "../config/supabase.js";

// status_event guarda cada cambio de estado y cada "avance" que el personal
// municipal escribe sin necesariamente cambiar el estado (ver ReportsService.addNote).
// classification_correction se pide sin corrected_by_id: GET /api/reports es público y el
// servicio solo expone la fecha y el motivo de la última corrección (ver conCorreccion).
// report_criterion guarda los criterios de urgencia que detectó el clasificador (ver conCriterios).
const CON_HISTORIAL =
  "*, status_event(id, status, note, date, performed_by_id), classification_correction(id, category, urgency, note, date), report_criterion(criterion_key)";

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

  /**
   * Una página de reportes, con la visibilidad y los filtros aplicados EN LA BASE DE DATOS (no se traen todos).
   * `ver` replica ReportsService.visiblePara: { esPersonal, userId, descartados }.
   * Devuelve { filas, total }.
   */
  async findPagina({ ver, estado, categoria, q, pagina, limite }) {
    const construir = (conDescarte, numeroDePagina = pagina, porPagina = limite) => {
      let consulta = ordenarPorFecha(
        supabase.from("report").select(CON_HISTORIAL, { count: "exact" }).order("created_at", { ascending: false }),
      );
      if (conDescarte) {
        if (ver.esPersonal) {
          if (ver.descartados === "solo") consulta = consulta.not("descartado_at", "is", null);
          else if (ver.descartados !== "incluir") consulta = consulta.is("descartado_at", null);
        } else {
          const publico = "and(descartado_at.is.null,verificacion_ubicacion.neq.fuera_jurisdiccion)";
          consulta = ver.userId ? consulta.or(`${publico},reporter_id.eq.${ver.userId}`) : consulta.or(publico);
        }
      } else if (!ver.esPersonal) {
        // Sin la migración del descarte solo se puede ocultar lo de fuera del distrito (esa columna ya existía).
        const fuera = "verificacion_ubicacion.neq.fuera_jurisdiccion";
        consulta = ver.userId ? consulta.or(`${fuera},reporter_id.eq.${ver.userId}`) : consulta.or(fuera);
      }
      if (estado) consulta = consulta.eq("status", estado);
      if (categoria) consulta = consulta.eq("category", categoria);
      if (q) {
        // Se quitan los caracteres que tienen significado en los filtros de PostgREST.
        const texto = q.replace(/[%,()*\\]/g, " ").trim();
        if (texto) consulta = consulta.or(`address.ilike.%${texto}%,folio.ilike.%${texto}%,description.ilike.%${texto}%`);
      }
      const desde = (numeroDePagina - 1) * porPagina;
      return consulta.range(desde, desde + porPagina - 1);
    };
    let conDescarte = true;
    let { data, error, count } = await construir(true);
    if (error?.code === "42703") {
      conDescarte = false;
      ({ data, error, count } = await construir(false));
    }
    // Una página más allá del final: PostgREST responde "rango no satisfacible". Se pide una fila para saber el total.
    if (error?.code === "PGRST103") {
      ({ count, error } = await construir(conDescarte, 1, 1));
      if (error) throw error;
      return { filas: [], total: count ?? 0 };
    }
    if (error) throw error;
    return { filas: data, total: count ?? data.length };
  },

  async findById(id) {
    const { data, error } = await ordenarPorFecha(
      supabase.from("report").select(CON_HISTORIAL).eq("id", id),
    ).maybeSingle();
    if (error) throw error;
    return data;
  },

  async create(report, criterios = []) {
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
    await this.guardarCriterios(data.id, criterios);
    return this.findById(data.id);
  },

  /**
   * Guarda los criterios de urgencia detectados (report_criterion). Si falla (por ejemplo, la tabla
   * urgency_criterion todavía no tiene sus 4 filas porque falta la migración), no interrumpe el reporte.
   */
  async guardarCriterios(id, criterios) {
    if (!criterios || criterios.length === 0) return;
    const { error } = await supabase
      .from("report_criterion")
      .insert(criterios.map((criterion_key) => ({ report_id: id, criterion_key })));
    if (error) console.warn(`No se pudieron guardar los criterios de urgencia: ${error.message}`);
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

  /** Reportes abiertos (Recibido o En proceso) creados antes de la fecha límite, para marcar los vencidos. */
  async findParaVencer(limiteIso) {
    const base = () =>
      supabase
        .from("report")
        .select("id, category, created_at")
        .in("status", ["Recibido", "En proceso"])
        .lt("created_at", limiteIso);
    // Los descartados no vencen. Si la migración del descarte aún no se aplicó, se pide sin ese filtro.
    let { data, error } = await base().is("descartado_at", null);
    if (error?.code === "42703") ({ data, error } = await base());
    if (error) throw error;
    return data;
  },

  /** De esos ids, los que ya tuvieron alguna vez el estado Vencido (solo se marca una vez). */
  async idsConEventoVencido(ids) {
    const { data, error } = await supabase
      .from("status_event")
      .select("report_id")
      .eq("status", "Vencido")
      .in("report_id", ids);
    if (error) throw error;
    return data.map((e) => e.report_id);
  },

  /** Pasa los reportes a Vencido (solo si siguen abiertos) y deja el status_event con su nota. */
  async marcarVencidos(ids, nota) {
    const { data, error } = await supabase
      .from("report")
      .update({ status: "Vencido" })
      .in("id", ids)
      .in("status", ["Recibido", "En proceso"])
      .select("id");
    if (error) throw error;
    if (data.length === 0) return 0;
    const { error: eventError } = await supabase
      .from("status_event")
      .insert(data.map((r) => ({ report_id: r.id, status: "Vencido", note: nota, performed_by_id: null })));
    if (eventError) throw eventError;
    return data.length;
  },

  /** Los reportes en estado Vencido (sin los descartados), el que lleva más tiempo esperando primero. */
  async findVencidos() {
    const base = () =>
      supabase
        .from("report")
        .select("id, folio, category, address, created_at")
        .eq("status", "Vencido")
        .order("created_at", { ascending: true });
    let { data, error } = await base().is("descartado_at", null);
    if (error?.code === "42703") ({ data, error } = await base());
    if (error) throw error;
    return data;
  },

  /** Cifras para el resumen semanal: recibidos y resueltos desde `desdeIso`, y cuántos hay pendientes hoy. */
  async estadisticasDesde(desdeIso) {
    // Cuenta reportes sin los descartados (si la migración del descarte aún no se aplicó, los cuenta todos).
    const contar = async (aplicar) => {
      const crear = () => aplicar(supabase.from("report").select("id", { count: "exact", head: true }));
      let { count, error } = await crear().is("descartado_at", null);
      if (error?.code === "42703") ({ count, error } = await crear());
      if (error) throw error;
      return count ?? 0;
    };
    const abiertos = ["Recibido", "En proceso", "Vencido"];
    const [recibidos, pendientes, vencidos, urgentes, resueltos] = await Promise.all([
      contar((q) => q.gte("created_at", desdeIso)),
      contar((q) => q.in("status", abiertos)),
      contar((q) => q.eq("status", "Vencido")),
      contar((q) => q.eq("current_urgency", "Alta").in("status", abiertos)),
      supabase
        .from("status_event")
        .select("id", { count: "exact", head: true })
        .eq("status", "Resuelto")
        .gte("date", desdeIso)
        .then(({ count, error }) => {
          if (error) throw error;
          return count ?? 0;
        }),
    ]);
    return { recibidos, resueltos, pendientes, vencidos, urgentes };
  },

  /** Reportes no resueltos, con lo mínimo para buscar posibles duplicados (ver duplicates.service.js). */
  async findActivosParaDuplicados() {
    const base = () => supabase.from("report").select("id, folio, category, lat, lng").neq("status", "Resuelto");
    // Un reporte descartado no cuenta como posible duplicado. Sin la migración del descarte, sin ese filtro.
    let { data, error } = await base().is("descartado_at", null);
    if (error?.code === "42703") ({ data, error } = await base());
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

  /** Separa el reporte de los demás (sigue guardado): motivo, nota para el personal y quién lo hizo. */
  async descartar(id, { motivo, note }, performedById) {
    const { data, error } = await supabase
      .from("report")
      .update({
        descartado_at: new Date().toISOString(),
        descartado_by_id: performedById ?? null,
        motivo_descarte: motivo,
        nota_descarte: note ?? null,
      })
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return this.findById(id);
  },

  /** Deshace el descarte. Con confirmarUbicacion, el personal da por buena la ubicación (dentro del distrito). */
  async restaurar(id, { confirmarUbicacion = false } = {}) {
    const cambios = { descartado_at: null, descartado_by_id: null, motivo_descarte: null, nota_descarte: null };
    if (confirmarUbicacion) cambios.verificacion_ubicacion = "dentro_jurisdiccion";
    const { data, error } = await supabase.from("report").update(cambios).eq("id", id).select("id").maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return this.findById(id);
  },

  /** Elimina el reporte y todo lo que cuelga de él (historial, correcciones y criterios). No se puede deshacer. */
  async eliminar(id) {
    for (const tabla of ["status_event", "classification_correction", "report_criterion"]) {
      const { error } = await supabase.from(tabla).delete().eq("report_id", id);
      if (error) throw error;
    }
    const { error } = await supabase.from("report").delete().eq("id", id);
    if (error) throw error;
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
