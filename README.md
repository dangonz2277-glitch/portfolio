<div align="center">

```
 ┌──────────────────────────────────────────┐
 │  ~/portfolio $ whoami                    │
 │  > daniel_pérez_arandia█                 │
 └──────────────────────────────────────────┘
```

# DANIEL PÉREZ ARANDIA

**Informático · Desarrollador de Software · Fotografía & Diseño**

![HTML5](https://img.shields.io/badge/HTML5-000000?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-000000?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-000000?style=for-the-badge&logo=javascript&logoColor=white)
![Canvas](https://img.shields.io/badge/Canvas_2D-1a0b2e?style=for-the-badge)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-1a0b2e?style=for-the-badge&logo=github&logoColor=white)

### [▶ Ver portafolio en vivo](https://dangonz2277-glitch.github.io/portfolio/)
![Vista previa](img/preview.png)

</div>

---

## `> sobre_este_proyecto`

Portafolio personal de una sola página, con estética de terminal de IDE: tema negro monocromático, tipografía monoespaciada y un fondo de **puntillismo morado medianoche** que ondula con el mouse. El color lo ponen mis proyectos.

Sin frameworks ni dependencias. HTML, CSS y JavaScript puros.

## `> secciones`

| # | Sección | Contenido |
|---|---------|-----------|
| 01 | **Sobre mí** | Perfil, habilidades, experiencia, educación y premios |
| 02 | **Diseño gráfico** | Logos, identidad visual y piezas gráficas |
| 03 | **Páginas web** | Sitios que desarrollé o en los que colaboré |
| 04 | **Redes** | Fotografía profesional, personal y contacto |

## `> características`

- 🌌 **Fondo inmersivo en WebGL:** polvo cósmico con profundidad y paralaje que reacciona al mouse, a los clics y al cambio de sección (la cámara avanza o retrocede).
- ⌨️ **Paleta de comandos:** `Ctrl/⌘ + K` o `/` para ir a una sección, cambiar de idioma, copiar el correo o abrir cualquier proyecto o red.
- 🧭 **Navegación:** bloque de selección que se desliza, atajos `←` `→` y `1`–`4`, deslizar en móvil, enlaces directos (`#web`, `#redes`) y botón Atrás.
- 🖥️ **Barra de estado tipo IDE:** hora de La Paz, sección actual y acceso al menú. Barra de progreso de lectura en la parte superior.
- 🎞️ **Detalles de fotógrafo:** marcas de enfoque de visor al pasar el mouse sobre las tarjetas.
- 🌐 **Bilingüe (ES / EN):** botón de idioma y detección automática del idioma del navegador.
- ⚡ **Optimizado:** partículas en la GPU (bajo consumo), 30 fps (15 en reposo), pausa con la pestaña oculta, respaldo 2D sin WebGL y respeto a `prefers-reduced-motion`.
- ♿ **Accesible:** foco visible, contraste alto, etiquetas ARIA y navegación completa con teclado.
- 📱 **Responsive.**

## `> estructura`

```
portfolio/
├── index.html      # contenido y secciones
├── style.css       # tema, animaciones y layout
├── bg.js           # fondo WebGL (con respaldo 2D)
├── script.js       # navegación, paleta de comandos e idioma
├── lang/
│   ├── es.js       # textos base en español
│   └── en.js       # traducción al inglés
└── img/            # imágenes de las tarjetas
```

## `> ejecutar_en_local`

```bash
git clone https://github.com/dangonz2277-glitch/portfolio.git
cd portfolio
```

Abre `index.html` en tu navegador. No requiere instalación ni servidor.

## `> idiomas`

Los textos viven en `lang/`. Para añadir o editar un idioma:

1. Copia `lang/es.js` como `lang/<codigo>.js`.
2. Cambia `LANG.es` por `LANG.<codigo>`.
3. Traduce solo los **valores**, sin tocar las claves ni las etiquetas HTML.

## `> personalizar`

| Qué | Dónde |
|-----|-------|
| Colores base | `:root` en `style.css` |
| Tono morado de los puntos | `fills` en `script.js` |
| Densidad del fondo | `const G` en `script.js` (más alto = menos puntos) |
| Intensidad del grano | `#grain { opacity }` en `style.css` |

## `> contacto`

<div align="center">

[![LinkedIn](https://img.shields.io/badge/LinkedIn-000000?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/daniel-perez-50bb01171)
[![Instagram profesional](https://img.shields.io/badge/@by.arandia-1a0b2e?style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/by.arandia/)
[![Instagram personal](https://img.shields.io/badge/@perez__arandia-000000?style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/perez_arandia/)
[![Correo](https://img.shields.io/badge/by.arandia27@gmail.com-1a0b2e?style=for-the-badge&logo=gmail&logoColor=white)](mailto:by.arandia27@gmail.com)

**La Paz, Bolivia**

<sub>© 2026 Daniel Pérez Arandia</sub>

</div>
