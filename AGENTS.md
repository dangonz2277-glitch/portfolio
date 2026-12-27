# AGENTS.md — Portafolio de Daniel Pérez Arandia

Portafolio personal de una sola página. HTML + CSS + JS **vanilla**, sin frameworks, sin build, sin dependencias npm. Se publica en GitHub Pages desde `main` (raíz). Abrir `index.html` debe bastar para verlo.

## Estructura

```
index.html      contenido y estructura (4 secciones)
style.css       estilos
script.js       navegación, paleta de comandos, barra de estado, i18n
bg.js           fondo WebGL de polvo cósmico (respaldo 2D). API: BG.ripple, BG.travel
lang/es.js      diccionario base (LANG.es). El texto real en español vive en index.html
lang/en.js      traducción (la escribe el dueño; no la generes salvo que se pida)
img/            imágenes de tarjetas
```

No añadas archivos ni carpetas sin pedirlo. Si hace falta, justifícalo antes.

## Diseño (no cambiar sin pedirlo)

- Monocromo negro. Fuente única: JetBrains Mono. Tipografía grande e impactante.
- Tokens en `:root`: `--bg:#000`, `--fg:#e8e8e8`, `--dim:#7d7d7d`, `--line:#1c1c1c`, `--ac:#8b72ee` (único acento, morado medianoche). No añadas colores nuevos.
- Estética de consola/IDE: etiquetas tipo código (`<b>const</b>`), cursor parpadeante `.cur` en títulos, barra de estado inferior, paleta de comandos (Ctrl/⌘+K o `/`).
- **Prohibido:** glassmorphism, `backdrop-filter`, blur sobre el fondo, sombras de colores, gradientes llamativos, emojis. Ya se probaron y se descartaron.
- Las imágenes de tarjeta se muestran en gris y toman color al hover. Mantenerlo.

## Rendimiento (prioridad alta)

El dueño ya tuvo sobrecalentamiento de laptop por el fondo. Cualquier cambio debe conservar:
- Canvas WebGL con `powerPreference:'low-power'`, DPR máximo 1.5, 30 fps (15 en reposo, 8 con reduced-motion).
- Grano = una textura CSS que se mueve con `transform` (no re-dibujar en canvas).
- Animar solo `transform` y `opacity`. Nada de `top/left/width/height`, nada de `mix-blend-mode`, nada de `filter` animado en elementos grandes salvo el blur de transición de secciones (permitido, ya existe).
- Sin librerías externas (nada de three.js, GSAP, jQuery…). Única petición externa: Google Fonts.
- Respetar `prefers-reduced-motion` en toda animación nueva.
- No añadir listeners `scroll`/`mousemove` sin `{passive:true}` y sin throttle con `requestAnimationFrame`.

## i18n

- Todo texto visible lleva `data-i18n="clave"` y su equivalente en `lang/es.js`.
- Claves **semánticas y estables**: `s3_proyecto_atlas_nombre`, no `s3_nombre3`. Nunca renumerar claves existentes.
- El español de `index.html` y `lang/es.js` debe ser idéntico. Al cambiar uno, cambia el otro en el mismo commit.
- Cada clave nueva en `es.js` se avisa al dueño para que la traduzca en `lang/en.js`. Las claves ausentes caen al español (no rompe nada).
- Textos de interfaz (paleta, avisos) viven en `UI` dentro de `script.js` y admiten claves `ui_*` en `lang/xx.js`.

## Contenido

- Los datos personales públicos ya publicados no se cambian sin pedirlo (enlaces de redes, correo, teléfono).
- Nunca añadir dirección postal, documento de identidad ni datos sensibles.
- Contenido demo/placeholder: márcalo con comentario `<!-- DEMO -->` para poder buscarlo después.

## Accesibilidad

- Contraste mínimo AA (el gris `--dim` ya cumple; no lo oscurezcas).
- Todo elemento interactivo alcanzable con teclado y con `:focus-visible` visible.
- `alt` descriptivo en imágenes; `rel="noopener noreferrer"` en todo `target="_blank"`.
- Una sola `<h1>`; títulos en orden.

## Código

- JS: ES2020, sin módulos ni transpilación, comillas simples, sin punto y coma opcional inconsistente (seguir el estilo existente de `script.js`).
- CSS: sin preprocesadores; media queries móviles a 700px.
- Cambios mínimos y localizados. No reformatear archivos enteros ni reordenar código que no se esté tocando.
- Nombres de archivos de imagen en minúsculas con guion bajo.

## Antes de dar algo por terminado

1. Abrir `index.html` y comprobar consola sin errores ni avisos.
2. Probar las 4 secciones: pestañas, flechas ← →, teclas 1–4, hash (`#web`), paleta (Ctrl+K), botón ES/EN.
3. Probar a 375 px de ancho: sin scroll horizontal, nav y barra de estado legibles.
4. Confirmar que no se añadieron colores, librerías ni peticiones de red nuevas.
5. Si se tocó `bg.js`: comprobar que el fondo sigue fluido y sin sobrecalentar.
6. Resumir al final: qué archivos cambiaron, qué claves i18n nuevas hay (lista) y qué queda pendiente.

## Commits

Mensajes en español, imperativo, una idea por commit: `añade sección X`, `corrige contraste en tarjetas`.
