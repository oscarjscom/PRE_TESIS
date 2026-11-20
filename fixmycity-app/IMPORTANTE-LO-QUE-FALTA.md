# Lo que falta para que la app funcione completa

Rony, esto es lo que necesito de tu lado (backend) para que la app publicada en
https://fixmycity-ate.vercel.app funcione igual que en local. El front ya está listo.

---

## 1. Variables del `.env` de la API

Tu API nueva usa variables que yo no tengo. Pásamelas por privado (no por GitHub):

| Variable | Para qué sirve | Qué pasa si falta |
|---|---|---|
| `BREVO_API_KEY` (o `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`) | Enviar correos | **"Olvidé mi contraseña" no manda el correo** |
| `EMAIL_FROM` | Remitente de los correos | Sale uno genérico (`no-responder@fixmycity.local`) |
| `DNI_HASH_SALT` | Clave para guardar el DNI cifrado | Usa la de desarrollo; conviene la real para que todos los DNI usen la misma |

`FRONTEND_URL` la pongo yo: `https://fixmycity-ate.vercel.app`.

---

## 2. API publicada desactualizada (esto rompe crear reportes)

La API en https://fixmycity-api.vercel.app es una copia vieja: **no tiene `/api/zones`**.
Sin zonas, el front manda una zona de prueba y Supabase rechaza el reporte:

```
invalid input syntax for type uuid: "demo-ate-centro"
```

Pasa al reportar desde el celular o desde la web publicada. En local (Docker) funciona bien.
**Solución:** subir tu API nueva a Vercel. Puedo subirla yo apenas tenga las variables del punto 1.

---

## 3. Una foto de 6.8 MB hace lenta la app

`GET /api/reports` pesa **7 MB** y tarda unos 6 segundos, casi todo por la foto en base64 del
reporte **EXP-68428E**. En celular con datos puede no cargar.

- Rápido: borrar o achicar esa foto.
- Ideal: que la lista no mande la foto completa (solo una miniatura o URL) y guardar las fotos
  en Supabase Storage. Detalle en `IDEAS-PENDIENTES.md` (#6).

---

## 4. Cuenta municipal

Existe `admin.prueba@example.com` en Supabase, pero no tengo la contraseña. Pásamela por privado
o dime cuál usar para entrar al panel municipal en la versión publicada.

---

## Lo demás (no urgente)

Ideas para más adelante en `IDEAS-PENDIENTES.md`: cuentas municipales por invitación (#5),
guardar la Configuración del panel (#7) y guardar la corrección de la IA (#8).

— Oscar
