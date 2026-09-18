# Instrucción pendiente para Lovable (créditos diarios agotados)

> Estado: Lovable ya generó la app base en un solo prompt — Portada (`/`, hero "La calle
> es de todos"), `/ciudadano` (formulario + lista "Mis reportes") y `/municipalidad`
> (KPIs, filtros, tabla de expedientes, ficha con sello "RECIBIDO"). Todo con datos mock.
> Esta es la instrucción "grande" para la próxima sesión de créditos (se resetean a diario,
> 5 por día), pensada para no gastar más de un crédito si es posible.

## Cómo usarla
1. Entra a https://lovable.dev/projects/bae3e719-0886-4dc7-999d-419dd3eb712f
2. Pega el texto de la **PARTE 1** completo en el chat de Lovable ("Pregúntale a Lovable...").
   Es la prioridad: el curso pide 1 perfil (Ciudadano) funcionando al 100% para la Semana 11.
3. La URL real del webhook ya está puesta abajo: `https://fixmycity.app.n8n.cloud/webhook/fixmycity/report`
   (no es una credencial secreta, es solo un endpoint). **El workflow ya está publicado
   y activo** (2026-09-12) — la URL responde de verdad con clasificación IA real.
4. Si sobra crédito el mismo día, continúa con la **PARTE 2**. Si no, guárdala para el
   día siguiente — no hace falta repetir la Parte 1.
5. Espera a que Lovable termine cada parte antes de pedir la siguiente (no mandar las dos
   partes juntas en un solo mensaje: son secciones grandes y separadas a propósito).

---

## PARTE 1 — Completar el perfil Ciudadano al 100% (prioridad, requisito del curso)

```
Necesito que completes el flujo del perfil Ciudadano de FixMyCity para que quede
funcionando de punta a punta. Mantén el mismo lenguaje visual ya usado (dirección de
diseño "Postre documental": tipografía condensada bold, fondo oscuro cinematográfico en
la portada, acento coral para CTAs, tarjetas claras en las vistas internas).

Trabaja en este orden, validando cada punto antes de seguir:

1. En el formulario de "/ciudadano" (Nueva denuncia), agrega un campo real de foto:
   un botón/área para subir o tomar una foto como evidencia, con preview de la imagen
   antes de enviar. Puede ser simulado (guardar la imagen localmente/mock), no necesita
   backend de almacenamiento real todavía.

2. En el mismo formulario, agrega captura de ubicación: un botón "Usar mi ubicación"
   que use la geolocalización del navegador, o un mini mapa donde el vecino marque el
   punto exacto — lo que sea más simple de implementar bien. El campo de dirección de
   texto libre puede quedarse como respaldo/edición manual.

3. Crea una página de "Detalle de reporte" (accesible al hacer clic en cualquier item de
   la lista "Mis reportes"): debe mostrar la foto, categoría, dirección, y una línea de
   tiempo vertical con los 4 estados posibles (Recibido → En proceso → Resuelto, o
   Vencido si corresponde), marcando visualmente en cuál está actualmente el reporte y
   la fecha de cada cambio.

4. Conecta el formulario de nueva denuncia a este webhook real (POST con el campo
   "descripcion" como texto), en vez de que el vecino elija la categoría manualmente:
   https://fixmycity.app.n8n.cloud/webhook/fixmycity/report
   El webhook responde JSON con { categoria, urgencia, razonamiento }. Usa "categoria"
   para clasificar el reporte automáticamente y muestra "urgencia" en el detalle del
   reporte. Si el webhook falla o tarda, deja un fallback simple (categoría "Otro",
   urgencia "Media") para que el formulario nunca se quede bloqueado.

Ve mostrando cada paso antes de pasar al siguiente. Si se te acaba el crédito a mitad de
un punto, detente al terminar el punto en el que estés — no dejes nada a medio construir.
```

---

## PARTE 2 — Municipalidad: acciones reales + panel de IA (siguiente prioridad)

```
Ahora completa el perfil Municipalidad de FixMyCity, mismo lenguaje visual ya usado:

1. En la ficha de detalle de un expediente (panel derecho de "/municipalidad"), agrega
   controles reales para cambiar el estado del reporte (botones o un selector: Recibido /
   En proceso / Resuelto / Vencido), que actualicen el estado mostrado en la tabla al
   instante (aunque sea con datos mock en memoria, sin backend real todavía).

2. En esa misma ficha, agrega un panel de "Clasificación IA" mostrando categoría,
   nivel de urgencia y un porcentaje de confianza simulado — visualmente similar a un
   resultado de análisis automático (badge de color según urgencia: alta=rojo,
   media=ámbar, baja=verde).

3. Agrega una pantalla simple de inicio de sesión (login) antes de entrar a
   "/municipalidad" — solo email + contraseña, sin necesidad de autenticación real
   todavía (puede aceptar cualquier valor y redirigir).

Trabaja un punto a la vez, validando con lo que veas en la vista previa antes de seguir.
Si se acaba el crédito, detente al terminar el punto en curso.
```

---

**Nota:** las pantallas de "Cola de Prioridad IA", "Analíticas" y "Configuración" (que sí
existen en el Figma) quedan para una Parte 3 futura — no son requisito del perfil único
que pide el curso para la Semana 11, así que no compiten por los créditos diarios hasta
que las Partes 1 y 2 estén cerradas.
