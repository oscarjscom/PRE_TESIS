import { ANONIMO, ReportsService } from "../services/reports.service.js";
import { analizarFoto } from "../services/vision.service.js";

const MAX_FOTO_BYTES = 10 * 1024 * 1024;

// Acepta la foto como data URL (data:image/jpeg;base64,...) o como base64 a secas, y comprueba por
// los primeros bytes que de verdad sea JPEG, PNG o WebP (no se confía en el texto del prefijo).
function bytesDeFoto(valor) {
  if (typeof valor !== "string" || valor.length === 0) return null;
  const base64 = valor.replace(/^data:image\/[a-z+.-]+;base64,/i, "");
  if (base64.length > MAX_FOTO_BYTES * 1.4) return null;
  const bytes = Buffer.from(base64, "base64");
  if (bytes.length < 12 || bytes.length > MAX_FOTO_BYTES) return null;
  const esJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const esPng = bytes[0] === 0x89 && bytes.toString('latin1', 1, 4) === 'PNG';
  const esWebp = bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP';
  return esJpeg || esPng || esWebp ? bytes : null;
}

// Quién está haciendo la llamada: el token es opcional en las rutas públicas.
function quienMira(req) {
  if (!req.user) return ANONIMO;
  return { esPersonal: req.user.role === "administrador", userId: req.user.sub ?? null };
}

const ESTADOS = ["Recibido", "En proceso", "Resuelto", "Vencido"];
const CATEGORIAS = ["Bache", "Vereda", "Escalón", "Alumbrado", "Basura", "Fuga de agua", "Otro"];

function errorDeConsulta(mensaje) {
  const err = new Error(mensaje);
  err.status = 400;
  return err;
}

// Parámetros opcionales de GET /api/reports: limite (1 a 200) y pagina activan la paginación; estado, categoria y q
// filtran (solo se usan paginando). Sin limite se devuelve todo, como antes.
function parametrosDeLista(query) {
  if (query.limite === undefined) return {};
  const limite = Number(query.limite);
  if (!Number.isInteger(limite) || limite < 1 || limite > 200) {
    throw errorDeConsulta("limite debe ser un entero entre 1 y 200");
  }
  const pagina = query.pagina === undefined ? 1 : Number(query.pagina);
  if (!Number.isInteger(pagina) || pagina < 1) throw errorDeConsulta("pagina debe ser un entero desde 1");
  if (query.estado !== undefined && !ESTADOS.includes(query.estado)) {
    throw errorDeConsulta(`estado debe ser uno de: ${ESTADOS.join(", ")}`);
  }
  if (query.categoria !== undefined && !CATEGORIAS.includes(query.categoria)) {
    throw errorDeConsulta(`categoria debe ser una de: ${CATEGORIAS.join(", ")}`);
  }
  const q = typeof query.q === "string" ? query.q.trim() : undefined;
  if (q && q.length > 100) throw errorDeConsulta("q no puede superar los 100 caracteres");
  return { limite, pagina, estado: query.estado, categoria: query.categoria, q: q || undefined };
}

export const ReportsController = {
  async list(req, res, next) {
    try {
      // ?descartados=solo | incluir: solo para el personal (para los demás se ignora).
      const descartados = ["solo", "incluir"].includes(req.query.descartados) ? req.query.descartados : undefined;
      const { reportes, paginacion } = await ReportsService.list(quienMira(req), {
        descartados,
        ...parametrosDeLista(req.query),
      });
      // Con ?limite=... el cuerpo sigue siendo un array; el total y las páginas van en encabezados.
      if (paginacion) {
        res.set({
          "X-Total-Count": String(paginacion.total),
          "X-Page": String(paginacion.pagina),
          "X-Per-Page": String(paginacion.limite),
          "X-Total-Pages": String(paginacion.paginas),
        });
      }
      res.json(reportes);
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const report = await ReportsService.getById(req.params.id, quienMira(req));
      if (!report) return res.status(404).json({ message: "Reporte no encontrado" });
      res.json(report);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const report = await ReportsService.create({ ...req.body, reporter_id: req.user.sub });
      res.status(201).json(report);
    } catch (err) {
      next(err);
    }
  },

  async changeStatus(req, res, next) {
    try {
      const report = await ReportsService.changeStatus(req.params.id, req.body.status, req.user.sub);
      if (!report) return res.status(404).json({ message: "Reporte no encontrado" });
      res.json(report);
    } catch (err) {
      next(err);
    }
  },

  async marcarVisto(req, res, next) {
    try {
      const report = await ReportsService.marcarVisto(req.params.id, req.user.sub);
      if (!report) return res.status(404).json({ message: "Reporte no encontrado" });
      res.json(report);
    } catch (err) {
      next(err);
    }
  },

  async changeClassification(req, res, next) {
    try {
      const report = await ReportsService.changeClassification(req.params.id, req.body ?? {}, req.user.sub);
      if (!report) return res.status(404).json({ message: "Reporte no encontrado" });
      res.json(report);
    } catch (err) {
      next(err);
    }
  },

  async derivar(req, res, next) {
    try {
      const report = await ReportsService.derivar(req.params.id, req.body ?? {}, req.user.sub);
      if (!report) return res.status(404).json({ message: "Reporte no encontrado" });
      res.json(report);
    } catch (err) {
      next(err);
    }
  },

  async analizarFoto(req, res, next) {
    try {
      const bytes = bytesDeFoto(req.body?.photo);
      if (!bytes) {
        return res.status(400).json({ message: "Envía una foto JPEG, PNG o WebP de hasta 10 MB en el campo photo" });
      }
      res.json(await analizarFoto(bytes));
    } catch (err) {
      next(err);
    }
  },

  async clasificar(req, res, next) {
    try {
      res.json(await ReportsService.clasificar(req.body ?? {}));
    } catch (err) {
      next(err);
    }
  },

  async descartar(req, res, next) {
    try {
      const report = await ReportsService.descartar(req.params.id, req.body ?? {}, req.user.sub);
      if (!report) return res.status(404).json({ message: "Reporte no encontrado" });
      res.json(report);
    } catch (err) {
      next(err);
    }
  },

  async restaurar(req, res, next) {
    try {
      const report = await ReportsService.restaurar(req.params.id, req.body ?? {});
      if (!report) return res.status(404).json({ message: "Reporte no encontrado" });
      res.json(report);
    } catch (err) {
      next(err);
    }
  },

  async eliminar(req, res, next) {
    try {
      const existia = await ReportsService.eliminar(req.params.id);
      if (!existia) return res.status(404).json({ message: "Reporte no encontrado" });
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  },

  async addNote(req, res, next) {
    try {
      const note = String(req.body.note ?? "").trim();
      if (!note) return res.status(400).json({ message: "La nota no puede estar vacía" });
      if (note.length > 500) {
        return res.status(400).json({ message: "La nota no puede superar los 500 caracteres" });
      }
      const report = await ReportsService.addNote(req.params.id, note, req.user.sub);
      if (!report) return res.status(404).json({ message: "Reporte no encontrado" });
      res.status(201).json(report);
    } catch (err) {
      next(err);
    }
  },
};
