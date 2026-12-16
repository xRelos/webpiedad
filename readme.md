# Web de la Agrupación de Portapasos Promesas de la Santísima Virgen de la Piedad

Web oficial de la Agrupación (Cartagena). Sitio estático en HTML, CSS y JavaScript, sin base de datos ni servidor propio.

## Estructura del proyecto

```text
webpiedadhtml/
├── index.html          → Página de inicio
├── historia.html       → Historia de la Agrupación
├── lunessanto.html     → Procesión del Lunes Santo
├── actos.html          → Actos y eventos
├── trono.html          → Plano del trono y consulta de puesto por DNI
├── multimedia.html     → Archivo multimedia (enlaces a Google Drive)
├── contacto.html       → Contacto, mapa y créditos
│
├── css/
│   ├── styles.css      → Estilos de la página de inicio
│   ├── historia.css    → Estilos de historia.html
│   ├── lunessanto.css  → Estilos de lunessanto.html
│   ├── actos.css       → Estilos de actos.html
│   ├── trono.css       → Estilos de trono.html
│   ├── multimedia.css  → Estilos de multimedia.html
│   └── contacto.css    → Estilos de contacto.html
│
├── js/
│   ├── main.js         → Menú móvil de la página de inicio
│   ├── historia.js     → Panel admin de la Sexta Vara
│   ├── lunessanto.js   → Menú móvil de Lunes Santo
│   ├── actos.js        → Acordeones de actos
│   ├── trono.js        → Buscador de DNI y panel admin del trono
│   ├── multimedia.js   → Modal de enlaces a Google Drive
│   └── contacto.js     → Mapa interactivo (Leaflet)
│
└── img/                → Imágenes locales (opcional; ahora mismo se usan enlaces externos)