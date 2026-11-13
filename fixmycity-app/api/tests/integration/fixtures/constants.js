// Ids e identidades fijas que usan tanto el seed (global-setup.js) como las
// pruebas, para no tener que "pasarse" valores entre procesos distintos.
export const DISTRITO_PRUEBA_ID = "22222222-2222-2222-2222-222222222222";
export const ZONA_PRUEBA_ID = "11111111-1111-1111-1111-111111111111";

export const ADMIN_EMAIL = "admin.pruebas@fixmycity.test";
export const ADMIN_PASSWORD = "PruebaAdmin123!";

// Usados por el mock de reniec.service (ver setup.js): cualquier otro DNI de
// 8 dígitos devuelve un nombre fijo que "coincide".
export const DNI_RENIEC_CAIDO = "11111111"; // simula un 503 (modo degradado)
export const DNI_NO_ENCONTRADO = "00000000"; // simula un 404
export const NOMBRE_RENIEC_MOCK = "VECINO DE PRUEBA ATE";
