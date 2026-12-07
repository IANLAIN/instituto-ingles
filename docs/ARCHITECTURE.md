# Arquitectura — Instituto de Inglés

Documento técnico sobre las tecnologías, la organización de módulos, el flujo de datos y las decisiones de diseño del sitio estático bilingüe del **Instituto de Inglés** (Cartago, Valle del Cauca). Para comandos de desarrollo y convenciones de trabajo consulta [`CONTRIBUTING.md`](./CONTRIBUTING.md); para guías operativas paso a paso consulta [`../AGENTS.md`](../AGENTS.md).

## Tecnologías y versiones

| Herramienta                                          | Versión                             | Rol                                                                                                |
| ---------------------------------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------- |
| Node.js                                              | 24.22.3 LTS (`>=22.23.4`)           | Entorno de ejecución                                                                               |
| Astro                                                | 7.4.14                              | Generador estático, enrutamiento i18n y optimización de imágenes (`astro:assets` + `sharp` 0.35.6) |
| TypeScript                                           | 6.0.3 (`astro/tsconfigs/strictest`) | Tipado estricto en código, plantillas y diccionarios                                               |
| Tailwind CSS + `@tailwindcss/vite`                   | 4.3.5                               | Utilidades CSS compiladas desde tokens únicos                                                      |
| `@astrojs/sitemap`                                   | 3.7.7                               | Generación automática de `sitemap-index.xml` con `xhtml:link` `hreflang`                           |
| `@fontsource-variable/fraunces` y `nunito`           | 5.3.1                               | Tipografías variables autoalojadas (`woff2`)                                                       |
| ESLint + `eslint-plugin-astro` + `typescript-eslint` | 10.16.0 / 3.2.3 / 8.74.0            | Análisis estático                                                                                  |
| Prettier + `prettier-plugin-astro`                   | 3.10.2 / 1.1.2                      | Formato consistente                                                                                |
| Vitest                                               | 5.1.2                               | Pruebas unitarias                                                                                  |
| Playwright + `@axe-core/playwright`                  | 1.65.2 / 4.14.1                     | Pruebas E2E, responsive y auditoría WCAG 2.2 AA                                                    |

No se incluye ningún framework de componentes de cliente (React, Vue, Svelte) ni backend.

## Árbol de directorios y responsabilidades

```text
instituto-ingles/
├── docs/
│   ├── ARCHITECTURE.md      # Diseño del sistema, flujo de datos y decisiones técnicas
│   └── CONTRIBUTING.md      # Entorno en Fedora, comandos, convenciones y flujo de entrega
├── src/
│   ├── assets/images/       # Fuentes gráficas originales procesadas por astro:assets
│   ├── components/
│   │   ├── layout/          # Cabecera, pie, selector de idioma, metadatos SEO, JSON-LD, favicons y botón flotante
│   │   ├── ui/              # Primitivas reutilizables: Button, Card, Icon, SectionTitle, WhatsAppButton
│   │   ├── home/            # Bloques exclusivos de Inicio (HeroSection, OfferSection, DirectorSection)
│   │   ├── courses/         # Bloques exclusivos de Cursos (AudiencesBanner, CourseCard, LevelsGrid)
│   │   └── contact/         # Bloques exclusivos de Contacto (ContactCard)
│   ├── data/                # Fuente única de datos oficiales, niveles, oferta, canales de contacto y mapa de rutas
│   ├── i18n/                # Configuración de idiomas, diccionarios tipados (es/en), detección, rutas y sitemap
│   ├── layouts/             # BaseLayout (documento HTML + SEO + botón flotante) y PageLayout (Header + main + Footer)
│   ├── pages/               # Rutas delgadas de Astro (/index, /404, /robots.txt y /[lang]/*)
│   ├── scripts/             # Módulos TypeScript de cliente mínimos y desacoplados
│   ├── styles/              # tokens.css (paleta, fuentes, sombras, escala fluida) y global.css
│   └── views/               # Composición por página: HomeView, CoursesView, ContactView, RootRedirectView, NotFoundView
├── tests/
│   ├── unit/                # Pruebas unitarias de i18n, rutas, enlaces e integridad de traducciones
│   └── e2e/                 # Pruebas E2E, responsive y accesibilidad con Playwright y axe-core
├── AGENTS.md                # Manual operativo para agentes de IA
├── README.md                # Identidad mínima del repositorio
└── astro.config.ts, tsconfig.json, eslint.config.js, playwright.config.ts, package.json
```

> **Nota sobre `public/`:** se omitió deliberadamente el directorio `public/` de la estructura de referencia para no mantener directorios vacíos ni copias manuales. Todos los recursos gráficos pasan por `astro:assets` (incluidos los favicons generados en compilación desde `logo_instituto.png` en `Favicons.astro`) y `robots.txt` se genera dinámicamente en `src/pages/robots.txt.ts` a partir de `SITE_URL`.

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

1. **Datos puros (`src/data/`):** `institute.ts` concentra nombre, directora, teléfono, dirección y canal de YouTube; `links.ts` deriva `tel:`, `wa.me` y la búsqueda de Google Maps; `courses.ts` y `offer.ts` enumeran niveles y oferta; `contact.ts` ensambla los canales reutilizados entre Contacto y el pie de página.
2. **Textos (`src/i18n/`):** `es.ts` define la estructura canónica de `Dictionary` (`types.ts`) y `en.ts` la implementa con `satisfies Dictionary`. Si falta o sobra una clave en cualquier idioma, `astro check` falla en compilación.
3. **Páginas delgadas (`src/pages/`):** cada ruta obtiene `lang` mediante `staticPathsFor(page)` y delega toda la presentación a su vista en `src/views/`.

## Enrutamiento e internacionalización

- **Mapa único de rutas (`src/data/routes.ts`):** `ROUTES` asocia cada `PageKey` (`home`, `courses`, `contact`) con su segmento por idioma (`''`, `cursos`/`courses`, `contacto`/`contact`). `pathFor`, `alternatesFor`, `matchPath` y `staticPathsFor` (`src/i18n/routing.ts`) derivan todas las URL internas, `hreflang` y el sitemap.
- **Detección y persistencia:** solo la raíz `/` ejecuta `src/scripts/locale-redirect.ts`, que consulta primero `localStorage` (`locale-storage.ts`, tolerante a entornos donde el almacenamiento esté bloqueado) y después `navigator.languages` (`detectLocale`), con español como respaldo. Sin JavaScript, `RootRedirectView.astro` muestra enlaces directos a `/es/` y `/en/`. Quien entra directamente a `/es/*` o `/en/*` nunca es redirigido.
- **SEO técnico:** `SeoHead.astro` emite `<title>`, `description`, `canonical`, `hreflang` (`es`, `en`, `x-default`), Open Graph y Twitter Card; `StructuredData.astro` inyecta JSON-LD `EducationalOrganization`. El dominio público vive únicamente en la constante `SITE_URL` de `astro.config.ts`.

## Estrategia de estilos y code splitting

- **Paleta cerrada por tokens:** `src/styles/tokens.css` reinicia `--color-*: initial`, `--font-*: initial` y `--shadow-*: initial` de Tailwind CSS v4 y expone únicamente `white` (`#ffffff`), `blue` (`#052779`) y `wine` (`#7c091a`), evitando que cualquier color por defecto de Tailwind se filtre accidentalmente.
- **Contraste WCAG 2.2 AA:** nunca se combina texto azul sobre vinotinto ni vinotinto sobre azul; todas las combinaciones activas superan ampliamente el mínimo 4.5:1 (`blue` sobre `white`: 13.35:1; `wine` sobre `white`: 10.99:1).
- **Code splitting por ruta:** cada sección tiene su propio archivo en `src/pages/[lang]/` (`index.astro`, `[courses].astro`, `[contact].astro`) para que Astro aísle sus estilos y scripts. El JavaScript de cliente se limita a tres módulos diminutos (< 1 KB en total): redirección en `/` (`locale-redirect.ts`), persistencia del selector (`locale-preference.ts`) y menú móvil (`mobile-menu.ts`).

## Decisiones técnicas principales

1. **Rutas parametrizadas por sección (`[courses].astro`, `[contact].astro`) en lugar de un `[...slug].astro` único:** mantiene un único componente por sección para ambos idiomas sin sacrificar el code splitting por página.
2. **Favicons y Open Graph generados con `getImage()`:** evita duplicar `logo_instituto.png` o `banner_instituto.jpg` en `public/` y garantiza hash de caché e integridad DRY.
3. **Configuración de Prettier en `package.json` con `--ignore-path .gitignore`:** reduce archivos de configuración en la raíz sin perder reglas explícitas para `.astro`.
4. **Menú móvil con mejora progresiva (`data-collapsible` + `[&:not([hidden])]:inline-flex`):** con JavaScript activo colapsa en menú desplegable accesible por teclado (`Escape`, `aria-expanded`, clic exterior); sin JavaScript el botón permanece oculto y los enlaces siguen visibles.
5. **Hoja de estilos crítica en línea y precarga de fuentes (`inlineStylesheets: 'always'` + `rel="preload"`):** elimina viajes de red bloqueantes de renderizado y sirve variantes `1x/2x/3x` del logo para pantallas de alta densidad.
