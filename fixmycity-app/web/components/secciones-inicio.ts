// Secciones del inicio, en orden. Las usan la barra de arriba (nombre corto), el indicador
// "Estás viendo" (nombre completo) y las capas del scroll (id = ancla #id).

export const SECCIONES_INICIO = [
  { id: "inicio", nombre: "Tu barrio", corto: "Tu barrio" },
  { id: "como-funciona", nombre: "Cómo funciona", corto: "Cómo funciona" },
  { id: "mapa", nombre: "Mapa de reportes", corto: "Mapa" },
  { id: "app", nombre: "App del vecino", corto: "App" },
  { id: "categorias", nombre: "Qué puedes reportar", corto: "Qué reportar" },
  { id: "preguntas", nombre: "Preguntas frecuentes", corto: "Preguntas" },
  { id: "reportar", nombre: "Reporta ahora", corto: "Reportar" },
] as const;

/** Las que aparecen en la barra de arriba (la última es el botón "Reportar", ya presente). */
export const SECCIONES_EN_BARRA = SECCIONES_INICIO.filter((s) => s.id !== "reportar");

/** Evento con el que el inicio avisa a la barra qué sección está a la vista. */
export const EVENTO_SECCION = "fmc:seccion";
