# Arquitectura — Instituto de Inglés

Documento técnico sobre las tecnologías, la organización de módulos, el flujo de datos y las decisiones de diseño del sitio estático bilingüe del **Instituto de Inglés** (Cartago, Valle del Cauca). Para comandos de desarrollo y convenciones de trabajo consulta [`CONTRIBUTING.md`](./CONTRIBUTING.md); para guías operativas paso a paso consulta [`../AGENTS.md`](../AGENTS.md).

## Tecnologías y versiones

| Herramienta                                          | Versión                             | Rol                                                                                                |
| ---------------------------------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------- |
| Node.js                                              | 24.22.3 LTS (`>=22.23.4`)           | Entorno de ejecución y ejecución directa de scripts TypeScript                                     |
| Astro                                                | 7.4.14                              | Generador estático, enrutamiento i18n y optimización de imágenes (`astro:assets` + `sharp` 0.35.6) |
| TypeScript                                           | 6.0.3 (`astro/tsconfigs/strictest`) | Tipado estricto en código, plantillas y diccionarios                                               |
| Tailwind CSS + `@tailwindcss/vite`                   | 4.3.5                               | Utilidades CSS compiladas desde tokens únicos                                                      |
| `@astrojs/sitemap`                                   | 3.7.7                               | Generación automática de `sitemap-index.xml` con `xhtml:link` `hreflang`                           |
| `@fontsource-variable/fraunces` y `nunito`           | 5.3.1                               | Tipografías variables autoalojadas (`woff2`)                                                       |
| `sharp`                                              | 0.35.6                              | Dependencia directa de desarrollo para generar íconos y validar imágenes en pruebas                |
| ESLint + `eslint-plugin-astro` + `typescript-eslint` | 10.16.0 / 3.2.3 / 8.74.0            | Análisis estático                                                                                  |
| Prettier + `prettier-plugin-astro`                   | 3.10.2 / 1.1.2                      | Formato consistente                                                                                |
| Vitest                                               | 5.1.2                               | Pruebas unitarias                                                                                  |
| Playwright + `@axe-core/playwright`                  | 1.65.2 / 4.14.1                     | Pruebas E2E en Chromium y Firefox, responsive y auditoría WCAG 2.2 AA                              |

No se incluye ningún framework de componentes de cliente (React, Vue, Svelte) ni backend.

## Árbol de directorios y responsabilidades

```text
institutodeingles/
├── docs/
│   ├── ARCHITECTURE.md      # Diseño del sistema, flujo de datos y decisiones técnicas
│   └── CONTRIBUTING.md      # Entorno en Fedora, comandos, convenciones y flujo de entrega
├── public/                  # Íconos estables (favicon.ico, PNG, apple-touch-icon, site.webmanifest) generados por script
├── scripts/
│   └── generate-favicons.ts # Generador reproducible de favicons cuadrados y webmanifest desde logo_instituto.png
├── src/
│   ├── assets/images/       # Imágenes institucionales y galerías descubiertas por astro:assets/import.meta.glob
│   ├── components/
│   │   ├── layout/          # Cabecera, pie centrado, selector de idioma, metadatos SEO, JSON-LD, favicons y botón flotante
│   │   ├── ui/              # Primitivas reutilizables: Button, Card, Icon, WhatsAppButton y piezas del PhotoCarousel
│   │   ├── home/            # Bloques de Inicio (HeroSection, IntroSection, AboutSection)
│   │   ├── courses/         # Bloques de Cursos (CoursesHero, ProgramsSection, CourseCard, LevelsGrid, EnrollmentSection)
│   │   └── contact/         # Bloques de Contacto (DirectorHero y ContactCard en pirámide invertida)
│   ├── data/                # Fuente única de datos oficiales, galerías, programas, niveles MCER, contactos y rutas
│   ├── i18n/                # Configuración de idiomas, diccionarios tipados (es/en), detección, rutas y sitemap
│   ├── layouts/             # BaseLayout (documento HTML + SEO + botón flotante) y PageLayout (Header + main + Footer)
│   ├── pages/               # Rutas delgadas de Astro (/index, /404, /robots.txt y /[lang]/*)
│   ├── scripts/             # Módulos TypeScript de cliente mínimos; carrusel y zoom solo en sus páginas
│   ├── styles/              # tokens.css, global.css y estilos aislados del carrusel y su diálogo
│   └── views/               # Composición por página: HomeView, CoursesView, ContactView, RootRedirectView, NotFoundView
├── tests/
│   ├── unit/                # Pruebas unitarias de i18n, rutas, enlaces, íconos estables e higiene del código
│   └── e2e/                 # Pruebas E2E, responsive y accesibilidad con Playwright y axe-core
├── AGENTS.md                # Manual operativo para agentes de IA
├── README.md                # Identidad mínima del repositorio
└── astro.config.ts, tsconfig.json, eslint.config.js, playwright.config.ts, package.json
```

## Flujo de datos

```mermaid
flowchart LR
  Data["src/data/*"] --> Views["src/views/*"]
  I18n["src/i18n/{es,en}.ts"] --> Views
  Routes["src/pages/*"] --> Views
  Views --> Layouts["src/layouts/*"]
  Views --> Components["src/components/*"]
  Tokens["src/styles/tokens.css"] --> Components
```

1. **Datos puros (`src/data/`):** `institute.ts` concentra nombre, año de fundación (`1994`), directora, licencias (`0857` y `699`), normas NTC (`5555` y `5580`), celular, teléfono fijo, correo electrónico, dirección, Instagram, YouTube y la función única de título `formatPageTitle`; `links.ts` deriva `tel:`, `mailto:`, la función única `whatsappHref` (`wa.me`), `@handle` y una búsqueda de Google Maps compuesta con el nombre oficial y la dirección, sin coordenadas; `programs.ts` y `courses.ts` enumeran programas oficiales y niveles MCER; `contact.ts` expone las tres tarjetas de Contacto (`getContactCards`) y los enlaces del pie (`getFooterContact`, `getFooterSocials`).
2. **Textos (`src/i18n/`):** `es.ts` define la estructura canónica de `Dictionary` (`types.ts`) y `en.ts` la implementa con `satisfies Dictionary`. Si falta o sobra una clave en cualquier idioma, `astro check` falla en compilación.
3. **Páginas delgadas (`src/pages/`):** cada ruta obtiene `lang` mediante `staticPathsFor(page)` y delega toda la presentación a su vista en `src/views/`.
4. **Galerías (`src/data/galleries.ts`):** tres `import.meta.glob` ordenan las fotos de Inicio, Niños y Jóvenes/Adultos por nombre. `PhotoCarousel.astro` procesa cada elemento con `astro:assets` (AVIF/WebP, srcset y dimensiones) sin mantener listas de archivos en código.

`HomeView` compone Inicio en este orden: `HeroSection` (banner, carrusel y un único bloque con lema y CTA), `IntroSection` y `AboutSection`. El CTA de matrícula se presenta junto al enlace a Cursos; no hay una segunda llamada a WhatsApp más abajo en la página.

## Enrutamiento, internacionalización y SEO técnico

- **Mapa único de rutas (`src/data/routes.ts`):** `ROUTES` asocia cada `PageKey` (`home`, `courses`, `contact`) con su segmento por idioma (`''`, `cursos`/`courses`, `contacto`/`contact`). `pathFor`, `alternatesFor`, `matchPath` y `staticPathsFor` (`src/i18n/routing.ts`) derivan todas las URL internas, `hreflang` y el sitemap (incluido el clúster recíproco en la raíz `/`).
- **Detección y persistencia:** solo la raíz `/` ejecuta `src/scripts/locale-redirect.ts`, que consulta primero `localStorage` (`locale-storage.ts`) y después `navigator.languages` (`detectLocale`), con español como respaldo. Sin JavaScript, `RootRedirectView.astro` muestra enlaces directos a `/es/` y `/en/`. Quien entra directamente a `/es/*` o `/en/*` nunca es redirigido.
- **Títulos, íconos estables y datos estructurados:** `SeoHead.astro` genera `<title>` y `og:title` exclusivamente mediante `formatPageTitle` (`Instituto de Inglés | <Sección>`), declara en todas las páginas (incluida `/`) los favicons de URL estable generados por `scripts/generate-favicons.ts`, e inyecta `StructuredData.astro` (`WebSite` en `/` + `EducationalOrganization` con logo, dirección, ambos teléfonos, correo, año de fundación, lema, directora, Instagram y YouTube). `robots.txt` se genera dinámicamente desde `SITE_URL` permitiendo la raíz y todos los íconos.

## Estrategia de estilos y code splitting

- **Paleta y sistema de tokens unificado:** `src/styles/tokens.css` reinicia colores, tipografías, radios y sombras de Tailwind CSS v4 y expone únicamente `white` (`#ffffff`), `blue` (`#052779`) y `wine` (`#7c091a`), junto con escalas tipográficas, radios (`--radius-*`), sombras (`--shadow-*`) y espaciados (`--space-*`). Las vistas alternan bloques sólidos azules (`bg-blue` con texto blanco), bandas suaves (`bg-blue/4`) y secciones blancas de alto contraste con acentos y llamadas a la acción en vinotinto (`bg-wine`).
- **Contraste WCAG 2.2 AA y microanimaciones:** nunca se combina texto azul sobre vinotinto ni vinotinto sobre azul; todas las combinaciones superan ampliamente 4.5:1 (`blue` sobre `white`: 13.35:1; `wine` sobre `white`: 10.99:1). `reveal` usa IntersectionObserver y transiciones de opacidad/transformación; el carrusel desactiva autoplay y perspectiva 3D con movimiento reducido.
- **Code splitting por ruta:** cada sección tiene su propio archivo en `src/pages/[lang]/` (`index.astro`, `[courses].astro`, `[contact].astro`) para que Astro aísle sus estilos y scripts. El módulo `photo-carousel.ts` se importa únicamente desde las páginas que renderizan el componente; no se usa biblioteca de carrusel ni de animación.
- **Carrusel progresivo y accesible:** sin JavaScript las imágenes permanecen en una fila con desplazamiento horizontal. Con JavaScript se muestran la foto activa y, cuando hay al menos tres, sus vecinas; cada instancia avanza cada 3000 ms y anima solo `transform`/`opacity` durante 500 ms. El temporizador único se pausa al perder visibilidad, con foco, puntero, toque, cambio de pestaña o preferencia de movimiento reducido. Solo la foto activa y la siguiente se cargan con prioridad cuando el carrusel entra en pantalla; las fotos inactivas son `inert`/`aria-hidden` y no se anuncian automáticamente.

## Decisiones técnicas principales

1. **Rutas parametrizadas por sección (`[courses].astro`, `[contact].astro`) en lugar de un `[...slug].astro` único:** mantiene un único componente por sección para ambos idiomas sin sacrificar el code splitting por página.
2. **Favicons en URL estables generados por `scripts/generate-favicons.ts` + Open Graph con `getImage()`:** garantiza URL fijas en la raíz (`/favicon.ico`, `/favicon-*.png`, `/apple-touch-icon.png`, `/site.webmanifest`) exigidas por rastreadores como Google Search sin ampliar `logo_instituto.png`, mientras las imágenes de contenido aprovechan `astro:assets`.
3. **Configuración de Prettier en `package.json` con `--ignore-path .gitignore`:** reduce archivos de configuración en la raíz sin perder reglas explícitas para `.astro`.
4. **Menú móvil con mejora progresiva (`data-collapsible` + `max-md:[&:not([hidden])]:inline-flex`):** en escritorio el botón permanece siempre oculto; en móvil con JavaScript colapsa en menú desplegable accesible por teclado (`Escape`, `aria-expanded`, clic exterior), y sin JavaScript los enlaces permanecen visibles.
5. **Zoom de galerías con `<dialog>` nativo:** cada diapositiva expone una imagen WebP de resolución original para la vista ampliada. El diálogo bilingüe devuelve el foco a su activador y emite eventos que detienen/reanudan el temporizador; Escape y el fondo permiten cerrarlo. `PhotoCarouselControls.astro` deja ocultables los controles sin desactivar el autoplay.
6. **Hoja de estilos crítica en línea y precarga de fuentes (`inlineStylesheets: 'always'` + `rel="preload"`):** elimina viajes de red bloqueantes de renderizado y sirve variantes `1x/2x/3x` del logo para pantallas de alta densidad.
