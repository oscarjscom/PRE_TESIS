# Completar Municipalidad y pulir FixMyCity

## Resultado
Una experiencia municipal con acceso simulado, gestión instantánea de expedientes y clasificación IA visible, integrada al estado compartido con Ciudadano. Todas las vistas conservarán la estética “Postre documental” y mejorarán en iconografía, accesibilidad y adaptación a pantallas pequeñas.

## Implementación
1. **Acceso municipal simulado**
   - Mostrar email y contraseña antes del panel; aceptar cualquier valor no vacío.
   - Mantener la sesión durante la navegación de la pestaña y ofrecer “Cerrar sesión”.

2. **Gestión conectada de expedientes**
   - Mantener una única fuente de reportes en memoria para Ciudadano, Municipalidad y detalle.
   - Actualizar estado, KPIs, tabla y línea de tiempo inmediatamente.
   - Seleccionar automáticamente reportes nuevos o conservar una selección válida al filtrar.

3. **Ficha municipal ampliada**
   - Añadir controles accesibles para los cuatro estados.
   - Incorporar “Clasificación IA” con categoría, urgencia codificada por color, razonamiento y confianza simulada estable por expediente.
   - Cuidar los estados sin reportes o sin coincidencias.

4. **Pulido visual transversal**
   - Sustituir flechas, checks y símbolos funcionales por iconos Lucide consistentes.
   - Unificar radios, sombras, escala tipográfica, espaciado en múltiplos de 8 y estados de foco.
   - Añadir transiciones de 200 ms, entrada del sello y respeto a reducción de movimiento.
   - Mejorar el flujo Ciudadano a 375 px y el tablero municipal en tablet, sin alterar rutas ni webhook.

## Validación
- Probar acceso, cierre de sesión, creación de un reporte, aparición en Municipalidad y cambio de estado reflejado en Ciudadano/detalle.
- Revisar visualmente portada, Ciudadano, detalle y Municipalidad a 375 px, tablet y escritorio.
- Confirmar contraste, foco por teclado, etiquetas e imágenes con texto alternativo.

## Nota técnica
El acceso y los reportes seguirán siendo simulados en memoria, como se pidió; recargar la pestaña reinicia los datos. La conexión existente con n8n no se modifica.
