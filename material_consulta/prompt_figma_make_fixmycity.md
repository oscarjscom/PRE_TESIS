# Prompt para Figma Make — FixMyCity

> Pega este prompt completo en Figma Make (figma.com → nuevo archivo → Figma Make).
> Genera un sistema de diseño centralizado con dos experiencias: app móvil (vecino) y panel web (municipalidad).

---

## PROMPT (copiar desde aquí)

```
Design a complete, centralized product called "FixMyCity" — a civic issue-reporting
platform for Peruvian municipalities, inspired by FixMyStreet.com and SeeClickFix,
adapted for the Peruvian market as a StartUp/GovTech SaaS product. Build ONE unified
design system used across two connected experiences: a citizen-facing MOBILE APP and
a municipality-facing WEB DASHBOARD. Both must share the same brand identity, colors,
typography, iconography, and component library — they are two faces of the same product,
not two separate apps.

CONTEXT & PROBLEM
Most Peruvian municipalities (only 199 of 1,891 had implemented the national online procedures system in 2024) have no proper
digital channel for citizens to report urban infrastructure problems — potholes, damaged
sidewalks, broken streetlights, garbage accumulation, water leaks. Citizens currently
report via phone calls, paper forms, or informal social media, causing lost reports and
zero transparency. FixMyCity solves this: citizens report with a photo and location, AI
classifies and prioritizes the report, the municipality manages it on a dashboard, and
both sides track status transparently. Pilot/reference municipality: Ate, Lima, Peru.

VISUAL STYLE
Modern and trustworthy, but approachable — not cold or overly bureaucratic (the primary
daily user is an everyday citizen, not a government employee). Clean, confidence-inspiring
interface suitable for a government client, balanced with warmth and simplicity for
non-technical citizens of all ages. Primary color: a trustworthy blue or teal (municipal,
civic feel) paired with a warm accent color for status/urgency indicators (used in the
status system below). Rounded, friendly iconography. Generous white space. Avoid generic
"AI startup" gradients or purple/violet clichés — this must feel civic and Peruvian, not
like a generic SaaS template.

STATUS SYSTEM (used consistently across both experiences)
Every report moves through 4 states, each with a distinct color:
- Recibido (Received) — gray/blue, neutral
- En proceso (In progress) — yellow/amber
- Resuelto (Resolved) — green
- Vencido (Overdue) — red/orange — an honest transparency alert shown when a report has
  been stuck too long without an update (this is a deliberate accountability feature, not
  a bug)

═══════════════════════════════════════════
PART 1 — MOBILE APP (Citizen / "Vecino")
═══════════════════════════════════════════
Design these screens, mobile-first (iOS/Android style, portrait):

1. Onboarding / Login — simple, welcoming, explains the app in one sentence per screen
   (3 short onboarding slides max), then phone number or email login.
2. Home / Map view — a map (OpenStreetMap style) centered on the user's location in Ate,
   Lima, showing nearby reports as colored pins matching the status system. A prominent
   floating "+" button to report a new issue.
3. Report a new issue (multi-step, minimal friction):
   a. Take/upload a photo of the problem
   b. Auto-detected GPS location, shown on a small map, adjustable by dragging a pin
   c. Category selector (icons): Bache/Pista (pothole/road), Vereda dañada (sidewalk),
      Alumbrado público (streetlight), Basura/Residuos (garbage), Fuga de agua (water leak),
      Otro (other)
   d. Short text description field
   e. Confirmation screen with a summary before submitting
4. My reports (list) — a list of the citizen's own submitted reports, each showing a
   thumbnail photo, category icon, status badge (color-coded), and date. Tappable to see detail.
5. Report detail — full photo, category, description, location on map, status timeline
   (visual stepper: Recibido → En proceso → Resuelto, with a "Vencido" warning state if
   applicable), and any municipal response/comment.
6. Community map / feed — browse all nearby reports from other citizens in the district
   (not just their own), to avoid duplicate reports and show transparency.
7. Profile — basic user info, notification settings, list of reports made.

Tone of copy: simple, warm, non-technical Spanish (Peru). Example microcopy: "Reporta en
30 segundos", "Tu reporte ya está en camino", "Este reporte lleva mucho tiempo sin
respuesta — te avisamos por transparencia."

═══════════════════════════════════════════
PART 2 — WEB DASHBOARD (Municipality staff)
═══════════════════════════════════════════
Design these screens, desktop web app style (sidebar navigation + main content area):

1. Login — professional, municipal branding placeholder (logo slot for "Municipalidad
   de Ate" or generic municipality logo), FixMyCity branding as the platform provider.
2. Dashboard / Overview — KPI cards at top (Total reports this month, % Resolved,
   Average resolution time, Overdue reports count), plus a map of the district showing
   all active reports color-coded by status, and a chart of reports by category.
3. Reports inbox (table/list view) — sortable, filterable table of all citizen reports:
   thumbnail, category, AI-assigned priority/urgency (High/Medium/Low badge), status,
   date reported, assigned staff member. Filters by status, category, date range, zone.
4. Report detail (staff view) — full report info (photo, location on map, description,
   citizen info), AI classification result with confidence/reasoning shown transparently,
   status update controls (dropdown/buttons to change status), internal notes field,
   assign-to-staff-member selector, and a public-facing response field the citizen will see.
5. AI Priority Queue — a focused view showing reports sorted by AI-assigned urgency,
   helping staff triage quickly (e.g., a water leak ranks higher than a faded street sign).
6. Analytics / Reports page — charts: reports by zone/neighborhood (heatmap or bar chart),
   reports by category over time, resolution time trends, staff performance.
7. Settings — municipality profile, staff/team management, category customization.

Tone: professional, efficient, data-forward but still visually clean — this is the tool
government staff use daily, it should feel capable and modern, not intimidating.

═══════════════════════════════════════════
DELIVERABLES
═══════════════════════════════════════════
Produce a cohesive design system (colors, typography scale, spacing, buttons, form inputs,
status badges, cards, map component, navigation patterns) applied consistently across all
screens listed above. Prioritize the Mobile App screens in Part 1 first — this is the
citizen-facing MVP that will be built into working code first. The Web Dashboard in Part 2
can be slightly less detailed but must use the exact same design language.
```

---

## Notas para Oscar
- Si tu seat de Figma sigue en "View", tienes que pegar este prompt directamente en Figma Make **desde tu propia cuenta** — desde acá no puedo ejecutarlo hasta que tengas permiso de edición.
- Prioricé la **app móvil del vecino** primero porque es el perfil que programaremos al 100% (semana 11).
- Puedes editar el prompt si algo no te convence antes de pegarlo (colores, pantallas, tono).
