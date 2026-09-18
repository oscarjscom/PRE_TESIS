# Instrucción pendiente para el Agente de Figma (créditos diarios agotados)

> Estado: las 9 pantallas base están 100% completas (5 móvil + 4 web, incluyendo el panel
> de IA + controles de estado que el agente terminó hoy). Esta es la instrucción "gigante"
> para la próxima sesión de créditos (se resetea diariamente), que cubre TODO lo que falta
> en un solo mensaje para no gastar de más.

## Cómo usarla
1. Entra al archivo Figma → ícono "Agentes" (barra izquierda) → "Nuevo chat".
2. Pega el texto de abajo completo.
3. Espera (puede tardar varios minutos, es una tarea grande) — el agente reporta su
   progreso paso a paso en el chat.

---

## PROMPT (copiar desde aquí)

```
I need you to complete the remaining screens and polish for the "FixMyCity" design system
in this file. Nine screens already exist (5 mobile: Home/Map, Report Issue, My Reports,
Report Detail with AI panel and status controls, Profile — and 4 web: Login, Dashboard
Overview, Reports Inbox table, Report Detail staff view). Match their exact visual language:
Inter font, deep blue #16516F as primary, coral #F06B3D as accent for CTAs, the 4-color
status system (gray=Recibido, amber=En proceso, green=Resuelto, red=Vencido), 14px card
corner radius, 12px pill badges, soft drop shadows on cards, generous padding.

Please do the following, working through them one at a time and validating each with a
screenshot before moving to the next:

PART 1 — Polish existing screens:
1. In "Web - Dashboard Overview", add a line/trend chart showing "Reportes por semana"
   (weekly report volume trend) as the dashboard's main visual, positioned above or beside
   the existing map and category bar chart — dashboards in this category typically lead
   with a trend chart. Use the primary blue color for the line.
2. In "Web - Dashboard Overview", add a small donut/pie chart showing the proportion of
   reports by status (Recibido/En proceso/Resuelto/Vencido), using the exact 4 status
   colors already established, placed near the KPI cards.
3. Review all sidebar navigation items across every web screen and make the hover/inactive
   state consistently styled as a rounded pill (matching the active state's pill shape,
   just with transparent/lighter fill) — right now only the active item is a pill.
4. Standardize every card's corner radius to 14px across all screens — some currently use
   10-12px inconsistently.
5. Add slightly more padding/breathing room between major sections in "Web - Dashboard
   Overview" and "Web - Bandeja de Reportes" — increase spacing between the header, KPI
   row, and content cards by about 8-16px.

PART 2 — Build the remaining new screens (place them to the right of existing content,
same 375x812 size for mobile / 1440x960 for web, same design tokens):

6. "Movil - Mapa Comunitario": a mobile screen showing a full-screen map of Ate with all
   nearby citizen reports (not just the user's own) as colored pins matching the status
   system, a toggle/filter row at top to filter by category, and a bottom sheet or card
   that appears when a pin is tapped showing a mini preview (photo thumbnail, category,
   status, date). Purpose: helps citizens see what's already reported nearby to avoid
   duplicates, and browse transparency data.

7. "Web - Cola de Prioridad IA": a web screen (sidebar nav same as others, mark "Cola de
   prioridad IA" as active) showing a focused, sorted list of reports ordered by
   AI-assigned urgency (High to Low), each row showing: thumbnail, description, category,
   a prominent urgency badge, days since reported, and a one-click "Asignar" action button.
   This is a triage tool for staff — make the highest-urgency items visually stand out more
   (e.g., a subtle colored left accent or slightly larger badge) than lower-priority ones.

8. "Web - Analiticas": a web screen (sidebar "Analíticas" active) with: a larger version of
   the weekly trend line chart, a bar chart comparing report volume by neighborhood/zone
   within Ate, a table or ranked list of "Tiempo promedio de resolución por categoría", and
   a comparison stat block showing this month vs last month for total reports and resolution
   rate (with up/down indicator arrows in green/red).

9. "Web - Configuracion": a web screen (sidebar "Configuración" active) with a simple settings
   layout: municipality profile section (name, logo upload placeholder, contact info fields),
   a staff/team management list (name, role, email, with an "Invitar miembro" button), and a
   category customization list (the report categories — Bache, Vereda, Alumbrado, Basura,
   Fuga de agua, Otro — each with a toggle to enable/disable and an edit icon).

Work through these 9 items sequentially, one script/step at a time, screenshotting each
result before moving to the next so nothing breaks. If you run low on credits partway
through, stop cleanly after finishing whichever numbered item you're on — don't leave a
screen half-built. Report back a summary list of what got completed.
```

---

**Nota:** si prefieres, puedes dividir esto en 2-3 mensajes más cortos en vez de uno solo
gigante, para reducir el riesgo de que se corte a la mitad si el crédito diario alcanza
para menos. Pero como Oscar pidió una sola instrucción grande, así queda lista tal cual.
