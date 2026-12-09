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
| Playwright + `@axe-core/playwright`                  | 1.65.2 / 4.14.1                     | Pruebas E2E en Chromium y Firefox, reloj simulado, responsive y auditoría WCAG 2.2 AA              |

No se incluye ningún framework de cliente (React, Vue, Svelte), backend ni librería externa de interfaz, carrusel o animación.

## Árbol de directorios y responsabilidades

```text
institutodeingles/
├── .github/workflows/
│   └── deploy.yml           # Construcción con Astro y despliegue automático a GitHub Pages al subir a main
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
│   │   ├── ui/              # Primitivas reutilizables: Button, Card, Icon, WhatsAppButton y PhotoCarousel (+ controles y zoom)
│   │   ├── home/            # Bloques de Inicio (HeroSection, IntroSection, AboutSection)
│   │   ├── courses/         # Bloques de Cursos (CoursesHero, ProgramsSection, CourseCard, LevelsGrid, EnrollmentSection)
│   │   └── contact/         # Bloques de Contacto (DirectorHero y ContactCard en pirámide invertida)
│   ├── data/                # Fuente única de datos oficiales, sitio/base, galerías, programas, niveles MCER, contactos y rutas
│   ├── i18n/                # Configuración de idiomas, diccionarios tipados (es/en), detección, rutas y sitemap
│   ├── layouts/             # BaseLayout (documento HTML + marca JS síncrona + SEO + botón flotante) y PageLayout
│   ├── pages/               # Rutas delgadas de Astro (/index, /404, /robots.txt y /[lang]/*)
│   ├── scripts/             # Módulos TypeScript mínimos de cliente (idioma, menú móvil, revelado escalonado, carrusel y zoom)
│   ├── styles/              # tokens.css, global.css y hojas modulares de programas, carrusel, controles y diálogo
│   └── views/               # Composición por página: HomeView, CoursesView, ContactView, RootRedirectView, NotFoundView
├── tests/
│   ├── unit/                # Pruebas unitarias de i18n, rutas, enlaces, íconos estables e higiene del código
│   └── e2e/                 # Pruebas E2E, reloj simulado, responsive y accesibilidad con Playwright y axe-core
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

1. **Datos puros (`src/data/`):** `institute.ts` concentra nombre, año de fundación (`1994`), directora, licencias (`0857` y `699`), normas NTC (`5555` y `5580`), celular, teléfono fijo, correo electrónico, dirección, Instagram, YouTube y `formatPageTitle`; `links.ts` deriva `tel:`, `mailto:`, `whatsappHref` (`wa.me`), `@handle` y la búsqueda de Google Maps con nombre oficial y dirección exacta sin coordenadas; `programs.ts` y `courses.ts` enumeran programas oficiales y niveles MCER; `contact.ts` expone las tres tarjetas de Contacto (`getContactCards`) y los enlaces del pie (`getFooterContact`, `getFooterSocials`).
2. **Textos (`src/i18n/`):** `es.ts` (junto con `courses-es.ts`) define la forma canónica de `Dictionary` (`types.ts`) y `en.ts` (`courses-en.ts`) la implementa con `satisfies Dictionary`. Si falta o sobra una clave, `astro check` falla en compilación; `tests/unit/data-and-quality.test.ts` verifica además que no queden claves, íconos ni componentes sin usar.
3. **Páginas delgadas (`src/pages/`):** cada ruta obtiene `lang` mediante `staticPathsFor(page)` y delega toda la presentación a su vista en `src/views/`.
4. **Galerías (`src/data/galleries.ts`):** tres `import.meta.glob` ordenan las fotos de `home`, `children` y `teens-adults` por nombre. `PhotoCarousel.astro` procesa cada foto con `astro:assets` (AVIF, WebP, `srcset` y miniatura de alta resolución WebP para zoom) sin listas manuales en código.

`HomeView` compone Inicio en orden: `HeroSection` (banda de banner institucional a todo el ancho e íntegro, carrusel `home` `4:3` con pausa discreta y tarjeta del lema con _«Escríbenos por WhatsApp»_ y _«Ver cursos»_), `IntroSection` y `AboutSection`, sin duplicar llamados a WhatsApp en el cuerpo de la página.

## Enrutamiento, internacionalización y SEO técnico

- **Origen y subruta base únicos (`src/data/site.ts`) + mapa de rutas (`src/data/routes.ts`):** `SITE_URL` (`https://ianlain.github.io`) y `SITE_BASE` (`/instituto-ingles`) se definen exclusivamente en `src/data/site.ts` y alimentan `astro.config.ts`, `scripts/generate-favicons.ts` y las pruebas. `ROUTES` asocia `home`, `courses` y `contact` con su segmento por idioma (`''`, `cursos`/`courses`, `contacto`/`contact`); `withBase`, `isSiteRoot`, `pathFor`, `alternatesFor`, `matchPath` y `staticPathsFor` (`src/i18n/routing.ts`) derivan todas las URL internas respetando `import.meta.env.BASE_URL`, `hreflang` y el sitemap (incluido `x-default` en `/instituto-ingles/`).
- **Detección y persistencia:** solo `/` ejecuta `src/scripts/locale-redirect.ts`, que consulta primero `localStorage` (`locale-storage.ts`) y después `navigator.languages` (`detectLocale`), con español como respaldo. Sin JavaScript, `RootRedirectView.astro` presenta enlaces directos a `/es/` y `/en/`.
- **Títulos, fuentes, íconos y datos estructurados:** `SeoHead.astro` genera `<title>` y `og:title` con `formatPageTitle` (`Instituto de Inglés | <Sección>`), precarga las fuentes variables únicamente fuera de la ruta de redirección `/`, declara en todas las páginas los favicons estables generados por `scripts/generate-favicons.ts` e inyecta `StructuredData.astro` (`WebSite` en `/` + `EducationalOrganization`).

## Estrategia de estilos, mejora progresiva sin CLS y code splitting

- **Sistema único de tokens (`src/styles/tokens.css`):** reinicia los valores por defecto de Tailwind CSS v4 y define blanco (`#ffffff`), azul institucional (`#052779`), vinotinto (`#7c091a`), ámbar mate (`#e6b422`), amarillo claro (`#fbefc4`) y neutros apagados. Sombras estándar pequeñas usan un negro neutro; no se usan degradados, brillos, vidrio ni desenfoques. Las excepciones visuales se limitan a la sombra azul sólida del marco infantil.
- **Contenedor compartido (`.container-page`):** limita el ancho con `--container-max`, centra con `margin-inline: auto` y usa el mismo `--space-gutter-safe` a ambos lados, derivado del gutter fluido y los dos `safe-area-inset`. Ningún componente agrega reserva lateral para WhatsApp. `--space-wa-clearance` se usa para el margen de desplazamiento inferior; el pie conserva una reserva vertical para el control fijo.
- **Programa General Niños (`ProgramsSection.astro` + `programs-section.css`):** mantiene el orden y contenido comunes, pero el elemento de lista infantil ocupa el ancho completo con `width: 100%`; su contenido interno usa `.container-page`. La franja y las ondas SVG se dimensionan dentro de ese bloque, sin `100vw`, además de las tres formas geométricas `aria-hidden`. El título usa Nunito 800 y el marco blanco grueso con sombra azul mantiene intacto el carrusel común.
- **Contraste WCAG 2.2 AA y animaciones de `transform`/`opacity`:** nunca se combina texto azul sobre vinotinto ni vinotinto sobre azul. Los héroes sobre el pliegue renderizan de inmediato para proteger el LCP; las secciones inferiores usan `.reveal` con entrada escalonada (`[data-reveal-item]`) una sola vez al desplazarse, animando exclusivamente `transform` y `opacity` y manteniéndose visibles si JavaScript falla, en impresión o bajo `prefers-reduced-motion: reduce`.
- **Mejora progresiva con `CLS = 0`:** `BaseLayout.astro` marca `document.documentElement.dataset.js = 'true'` de forma síncrona en `<head>` antes del primer pintado. Así, con JavaScript activo, el menú móvil colapsado y el escenario CSS Grid `4:3` del carrusel adoptan su geometría definitiva desde el fotograma inicial (`CLS = 0`), mientras que sin JavaScript los enlaces del encabezado permanecen visibles y las galerías funcionan como filas horizontales con `scroll-snap`.
- **Carrusel `4:3` unificado y accesible:** un solo componente (`PhotoCarousel.astro`) adapta su presentación según la cantidad de imágenes (`single` fija con 1 foto, `duo` con transición suave sin duplicados con 2, `coverflow` 3D con 3 o más) apilando las diapositivas en una celda CSS Grid (`grid-area: stage`) cuya altura deriva estrictamente del formato `4:3`, sin `vh` ni `position: absolute` fuera de flujo. En Inicio oculta flechas e indicadores pero mantiene un botón discreto de pausa/reanudación accesible por teclado; en Cursos muestra anterior, pausa, siguiente e indicadores. Un único temporizador de `3000 ms` se pausa con puntero de ratón, foco, toque/deslizamiento táctil, diálogo `<dialog>` de zoom, salida de pantalla, pestaña oculta o `prefers-reduced-motion`, y se reanuda siempre al cesar todas las causas.

## Decisiones técnicas principales

1. **Rutas parametrizadas por sección (`index.astro`, `[courses].astro`, `[contact].astro`):** conserva una sola vista por sección para ambos idiomas manteniendo code splitting independiente por página.
2. **Escenario CSS Grid `4:3` en lugar de posicionamiento absoluto:** garantiza que la altura del carrusel coincida exactamente con su foto activa en cualquier pantalla (`320 px` a `3840 px`), evitando bandas blancas, solapamientos y cajas de puntero fuera de flujo.
3. **Favicons en URL estables (`public/`) + imágenes de contenido con `astro:assets`:** ofrece rutas fijas en la raíz para buscadores y navegadores sin ampliar `logo_instituto.png`, mientras el banner, el retrato y las galerías se sirven en AVIF/WebP adaptativos.
4. **Zoom nativo con `<dialog>`:** abre la foto en resolución completa con clic, `Enter` o `Espacio`, pausa el carrusel mientras está abierto, cierra con botón, fondo o `Escape` y restaura el foco al disparador.
5. **Botón flotante adaptativo (`WhatsAppFloat.astro`):** muestra ícono circular animado en pantallas móviles estrechas y añade la pastilla _«¡Escríbenos!»_ desde `md:`, respetando `prefers-reduced-motion` y los márgenes seguros del viewport. El espacio se reserva verticalmente al final, nunca reduciendo ni desplazando los contenedores.
