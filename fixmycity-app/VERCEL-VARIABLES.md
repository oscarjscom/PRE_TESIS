# Variables de Vercel: lista de pasos

**Para:** Rony y Oscar · **Fecha:** 2 de diciembre de 2026

Este archivo **no tiene ningún valor secreto**: solo dice qué variable hay que poner, de dónde sale su valor y qué falla si falta. Los valores van en Vercel, nunca en git ni en un chat.

## Orden recomendado

1. Poner o revisar las variables (secciones 1 y 2).
2. **Volver a publicar** (sección 3). Vercel aplica una variable nueva solo a los despliegues nuevos: si no se vuelve a publicar, no pasa nada.
3. Comprobar (sección 4).

---

## 1. API (proyecto `fixmycity-api` en Vercel)

*Vercel → proyecto de la API → Settings → Environment Variables → entorno **Production**.*

### Las que deben estar (si falta una, la API falla o una parte no funciona)

| Variable | Valor | Si falta o está mal |
|---|---|---|
| `SUPABASE_URL` | La URL del proyecto (Supabase → Project Settings → API) | La API no responde |
| `SUPABASE_SERVICE_ROLE_KEY` | La clave *service role* (misma pantalla; **secreta**) | La API no responde |
| `JWT_SECRET` | La que ya está puesta. **No cambiarla**: cerraría todas las sesiones | Nadie puede iniciar sesión |
| `CORS_ORIGIN` | `https://fixmycity-ate.vercel.app` (sin `/` al final) | **El navegador bloquea todas las llamadas de la web** |
| `FRONTEND_URL` | `https://fixmycity-ate.vercel.app` | Los enlaces de los correos apuntan a `localhost` |

### Para los correos (recuperar contraseña y avisos al personal)

| Variable | Valor | Si falta o está mal |
|---|---|---|
| `BREVO_API_KEY` | La misma de tu `.env` local (con permiso de "Emails transaccionales") | No sale ningún correo (la API responde igual, solo queda en el log) |
| `EMAIL_FROM` | El remitente verificado en Brevo, con el formato `FixMyCity Ate <correo@dominio.com>` | Brevo rechaza el envío |
| `ALERTAS_DESTINATARIOS` | Los correos del personal que recibirán los avisos, separados por coma | **Sin esta variable no sale ningún aviso**: la cuenta administradora de producción es de `example.com` y se omite |

Tu prueba local con `npm run probar:avisos` ya demostró que la clave y el remitente de tu `.env` funcionan; en Vercel hay que poner **los mismos valores**.

### Otras que ya deberían estar

| Variable | Valor | Si falta o está mal |
|---|---|---|
| `DNI_HASH_SALT` | La que ya está puesta. **No cambiarla sin plan**: los DNI ya registrados dejarían de coincidir | Cambia cómo se guardan los DNI nuevos |
| `DECOLECTA_API_KEY` | Clave de Decolecta (RENIEC) | El DNI queda "pendiente" (modo degradado, no es un error) |
| `DISTRITO_OBJETIVO` | `Ate` (es el valor por defecto) | Usa `Ate` igual |

### Opcionales (tienen valor por defecto; no hace falta tocarlas)

`JWT_EXPIRES_IN`, `REFRESH_TOKEN_EXPIRES_IN_DAYS`, `RESET_TOKEN_EXPIRES_IN_MINUTES`, `SUPABASE_STORAGE_BUCKET` (por defecto `report-photos`), `GEOCODING_USER_AGENT`, `OVERPASS_URL`, `TRUST_PROXY` (por defecto `1`, el valor correcto detrás de Vercel: déjala sin definir).

### Las que NO hay que poner en Vercel

- **`VISION_HABILITADA`**: el análisis de fotos con IA no cabe en Vercel; déjala vacía. Allí la ruta responde `disponible: false` y todo sigue igual.
- `SMTP_*`: solo si no se usa Brevo.

---

## 2. Web (proyecto `fixmycity-ate` en Vercel)

| Variable | Valor | Si falta o está mal |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `https://fixmycity-api.vercel.app` | La web entra en modo demostración y no muestra reportes reales |

Esta se lee **al compilar**: si se cambia, hay que volver a publicar la web.

---

## 3. Volver a publicar

- **API:** publicar desde el último commit de `main` (como hizo Oscar con `28b045b`). Desde el panel de Vercel (*Deployments → ⋯ → Redeploy*) solo repite el despliegue anterior: para que tome el código nuevo hay que publicar desde la copia actual del repositorio.
- **Web:** igual, si se cambió `NEXT_PUBLIC_API_URL` o algo del front.
- Las migraciones de Supabase **ya están aplicadas** en producción (se comprobó el 2-dic).

---

## 4. Cómo comprobar que quedó bien

| Comprobación | Cómo | Resultado esperado |
|---|---|---|
| La API es la versión nueva | `curl.exe -s -o NUL -w "%{http_code}" -X POST https://fixmycity-api.vercel.app/api/reports/clasificar` | `401` (si da `404`, sigue la versión vieja) |
| La web habla con la API | Abrir `https://fixmycity-ate.vercel.app` y ver reportes reales; en la consola del navegador no debe haber errores de CORS | Se ven los reportes |
| Los reportes traen lo nuevo | `curl.exe -s https://fixmycity-api.vercel.app/api/reports` | Cada reporte con `criterios` y `descartado` |
| El correo de recuperación | "Olvidé mi contraseña" con un correo real | Llega el correo, con un enlace a `fixmycity-ate.vercel.app` |
| El aviso de urgencia alta | Crear un reporte con la descripción "Bache profundo cerca del colegio" | Llega "Urgencia alta: Bache…" a los de `ALERTAS_DESTINATARIOS` |

---

## 5. Seguridad

- **Nunca** pegar claves en git, chats ni capturas. `api/.env` y `README.privado.md` están en `.gitignore`.
- Después de la sustentación, **regenerar** las claves de Brevo, Gmail y Decolecta, y valorar cambiar `DNI_HASH_SALT` con un plan (hay que migrar los DNI ya guardados, porque su hash cambiaría).
- Cuando se regenere una clave, actualizarla en `api/.env` local **y** en Vercel, y volver a publicar.
