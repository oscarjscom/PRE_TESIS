// Fotografías de la portada (Wikimedia Commons). Cada una existe en varios anchos en
// /images/parallax: {id}-960.jpg, {id}-1920.jpg y, si el original lo permite, {id}-3840.jpg.
// Créditos completos: public/images/parallax/CREDITOS.md

export type FotoPortada = {
  id: string;
  /** Anchos disponibles, de menor a mayor (el original limita el máximo de cada foto). */
  widths: number[];
  alt: string;
  /** Autor y licencia, tal como se muestran junto a la foto. */
  credit: string;
  source: string;
  /** Punto de enfoque al recortar (object-position). */
  position?: string;
};

const FULL = [960, 1920, 3840];
const HD = [960, 1920];
const WIKI = "https://commons.wikimedia.org/wiki/File:";

export const FOTOS = {
  bache: {
    id: "bache",
    widths: FULL,
    alt: "Un bache con basura dentro, en el pavimento de una calle",
    credit: "Aletsssss · CC BY 4.0",
    source: WIKI + "Bache_de_calle_de_Milpa_Alta.jpg",
  },
  vereda: {
    id: "vereda",
    widths: FULL,
    alt: "Vereda destruida por las raíces de un árbol, con losetas sueltas",
    credit: "NaBUru38 · CC BY-SA 4.0",
    source: WIKI + "Damaged_sidewalk_in_Montevideo_-_02.jpg",
  },
  escalon: {
    id: "escalon",
    widths: FULL,
    alt: "Escalera de concreto desgastada, con la pintura levantada",
    credit: "PattayaPatrol · CC BY-SA 4.0",
    source:
      WIKI +
      "DSC_7577_A_weathered_concrete_staircase_with_peeling_paint_and_balustrades_leading_up_to_an_open_sunlit_landing_overlooking_a_clear_sky_and_distant_palm.jpg",
  },
  alumbrado: {
    id: "alumbrado",
    widths: FULL,
    alt: "Calle de noche con postes de alumbrado público encendidos",
    credit: "PattayaPatrol · CC BY-SA 4.0",
    source:
      WIKI +
      "DSC_8376_A_quiet_well-lit_city_street_at_night_with_rows_of_streetlights_and_a_few_buildings_lining_the_roadway.jpg",
  },
  basura: {
    id: "basura",
    widths: FULL,
    alt: "Bolsas de basura acumuladas en la esquina de una calle",
    credit: "Martín Vasco · CC BY-SA 4.0",
    source: WIKI + "Street_art_and_waste_on_Coronel_Talbot_and_Gran_Colombia,_Cuenca.jpg",
    position: "center 70%",
  },
  fuga: {
    id: "fuga",
    widths: FULL,
    alt: "Zanja abierta en una calle para reparar una tubería de agua reventada",
    credit: "Jordiferrer · CC BY-SA 4.0",
    source: WIKI + "2016_Canonada_d%27aigua_rebentada_al_carrer_Ganduxer_01.jpg",
  },
  otro: {
    id: "otro",
    widths: FULL,
    alt: "Calle de una ciudad peruana con casas de adobe",
    credit: "H.dav.are · CC BY-SA 4.0",
    source: WIKI + "Street_of_Lampa_city_in_Puno,_Peru.jpg",
  },
  cuadrilla: {
    id: "cuadrilla",
    widths: HD,
    alt: "Cuadrilla de trabajadores reparando el asfalto de una calle",
    credit: "Kevin Teague · CC BY 2.0",
    source: WIKI + "Street_Crew_(27285899).jpg",
  },
  acera: {
    id: "acera",
    widths: HD,
    alt: "Acera de concreto quebrada alrededor de una tapa de registro",
    credit: "Bobjgalindo · CC BY 4.0",
    source: WIKI + "Acera_quebrada_de_concreto_no_reparada_en_Maracay,_Venezuela.jpg",
  },
  "bache-avenida": {
    id: "bache-avenida",
    widths: FULL,
    alt: "Bache en el asfalto de una avenida con una moto pasando",
    credit: "Autor desconocido · CC0",
    source: WIKI + "Bache_ENP1.jpg",
  },
  avenida: {
    id: "avenida",
    widths: FULL,
    alt: "Avenida de noche con una fila de postes de alumbrado encendidos",
    credit: "PattayaPatrol · CC BY-SA 4.0",
    source:
      WIKI +
      "DZ6_1685_Quiet_city_street_at_night_lined_with_glowing_streetlights_and_empty_lanes_stretching_toward_distant_buildings.jpg",
  },
  "ciudad-plaza": {
    id: "ciudad-plaza",
    widths: HD,
    alt: "Malecón de Miraflores frente al parque Intihuatana, con el mar al fondo",
    credit: "Wasiwatana · CC BY-SA 4.0",
    source: WIKI + "Malec%C3%B3n_de_Miraflores_frente_al_Parque_Intihuatana.jpg",
  },
  "ciudad-malecon": {
    id: "ciudad-malecon",
    widths: [960],
    alt: "Malecón de Miraflores, con áreas verdes cuidadas junto al mar",
    credit: "Julia Sumangil · CC BY-SA 4.0",
    source: WIKI + "Miraflores_Boardwalk.jpg",
  },
} satisfies Record<string, FotoPortada>;

export type FotoId = keyof typeof FOTOS;

/** Atributos srcSet y src de la versión más liviana, para que el navegador elija. */
export function fotoSrcSet(foto: FotoPortada) {
  return foto.widths.map((w) => `/images/parallax/${foto.id}-${w}.jpg ${w}w`).join(", ");
}

export function fotoSrc(foto: FotoPortada) {
  return `/images/parallax/${foto.id}-${foto.widths[0] ?? 960}.jpg`;
}
