# ATELIER — Powered by NEXO

ATELIER es una PWA móvil minimalista para convertir ideas desordenadas en proyectos claros, tareas accionables y una próxima acción concreta. Está pensada para iPhone, GitHub Pages y uso inmediato sin instalación pesada.

## Qué es ATELIER

ATELIER es la interfaz: una experiencia limpia, estilo Apple, donde capturas una idea, generas un plan, revisas herramientas, tomas notas rápidas y mides progreso.

## Qué es NEXO

NEXO es el motor local que ordena la idea. En esta versión no usa APIs ni backend: clasifica por palabras clave, genera objetivo, tareas, herramientas, blueprint y prompt técnico usando JavaScript vanilla.

## Cómo usar la app

1. Abre `index.html` en el navegador o publícalo en GitHub Pages.
2. Escribe una idea en la sección **Capturar Idea**.
3. Pulsa **Capturar idea** y luego **Generar plan**.
4. Marca tareas completadas en **Plan** o **Progreso**.
5. Añade herramientas y notas rápidas si lo necesitas.
6. Copia, descarga o exporta el prompt para Codex desde la sección **Plan**.

## Funciones actuales

- Captura y validación de ideas.
- Análisis local por palabras clave.
- Categorías: IA, Negocio, Música, Construcción, Finanzas, Salud, Personal y General.
- Generación de título, resumen, objetivo, próxima acción, tareas, dificultad y tiempo estimado.
- Herramientas sugeridas según categoría.
- Tareas con checkboxes persistentes.
- Barra y contador de progreso.
- Historial local de hasta 10 planes.
- Carga y borrado individual de planes guardados.
- Notas rápidas por plan.
- Herramientas personalizadas.
- Copia al portapapeles.
- Descarga del plan en `.txt`.
- Blueprint de herramienta.
- Prompt técnico para Codex.
- Persistencia con `localStorage`.
- Compatible con GitHub Pages mediante `.nojekyll`.

## Limitaciones

- No incluye backend.
- No usa APIs externas.
- No hay login ni sincronización entre dispositivos.
- El análisis es heurístico y local; no es IA real todavía.
- Los datos viven en el `localStorage` del navegador actual.

## Próximos pasos futuros

Estos puntos están planeados, pero no se implementan todavía:

- Voz con Whisper.
- IA real con OpenAI/Ollama.
- Automatizaciones con n8n.
- Login.
- Supabase.
- App nativa.
- Sincronización entre dispositivos.

## Cómo publicarlo en GitHub Pages

1. Sube estos archivos a la rama principal del repositorio:
   - `index.html`
   - `styles.css`
   - `app.js`
   - `README.md`
   - `.nojekyll`
2. En GitHub, ve a **Settings → Pages**.
3. En **Build and deployment**, selecciona **Deploy from a branch**.
4. Elige la rama `main` y la carpeta `/root`.
5. Guarda los cambios y abre la URL que GitHub Pages genere.

## Desarrollo local

No hay build system ni dependencias obligatorias. Puedes abrir `index.html` directamente o servir la carpeta con cualquier servidor estático.
