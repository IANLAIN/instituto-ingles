# Guía de contribución — Instituto de Inglés

Instrucciones para preparar el entorno en Fedora Linux, ejecutar las herramientas de calidad y colaborar manteniendo la arquitectura descrita en [`ARCHITECTURE.md`](./ARCHITECTURE.md). Si eres un agente automatizado, revisa también [`../AGENTS.md`](../AGENTS.md).

## Preparación del entorno en Fedora Linux

1. **Verifica sistema y repositorios oficiales** (`fedora` y `updates`):
   ```bash
   cat /etc/fedora-release && uname -m && dnf repolist
   ```
   _(En variantes atómicas como Silverblue o Kinoite trabaja dentro de `toolbox` o `distrobox` en lugar de usar `dnf` sobre el sistema base)._
2. **Instala Node.js LTS compatible (`>=22.23.4`) y Git** desde los repositorios oficiales:
   ```bash
   sudo dnf install git nodejs24 nodejs24-bin nodejs24-npm-bin
   ```
3. **Instala dependencias del proyecto y los navegadores de pruebas:**
   En Fedora no uses `npx playwright install --with-deps` (diseñado para Debian/Ubuntu). Si faltan librerías gráficas del sistema para Chromium o Firefox, instálalas con `dnf`:
   ```bash
   sudo dnf install nss nspr atk at-spi2-atk cups-libs libdrm libxkbcommon \
     libXcomposite libXdamage libXfixes libXrandr mesa-libgbm pango cairo alsa-lib gtk3
   npm ci
   npx playwright install chromium firefox
   ```

## Comandos disponibles

| Comando            | Descripción                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------ |
| `npm run dev`      | Inicia el servidor de desarrollo de Astro con recarga en caliente                          |
| `npm run icons`    | Regenera `public/favicon.ico`, PNG, `apple-touch-icon.png` y `site.webmanifest` desde logo |
| `npm run build`    | Compila el sitio estático optimizado en `dist/`                                            |
| `npm run preview`  | Sirve localmente el contenido compilado de `dist/`                                         |
| `npm run format`   | Formatea todos los archivos del proyecto con Prettier                                      |
| `npm run lint`     | Ejecuta ESLint y verifica el formato con Prettier                                          |
| `npm run check`    | Sincroniza tipos de Astro y ejecuta `astro check` (TypeScript estricto)                    |
| `npm run test`     | Ejecuta las pruebas unitarias con Vitest (`tests/unit/`)                                   |
| `npm run test:e2e` | Ejecuta E2E, reloj simulado, responsive y axe-core en Chromium y Firefox (`tests/e2e/`)    |
| `npm run clean`    | Elimina únicamente `dist/`, `.astro/` y reportes temporales de Playwright (nunca recursos) |
| `npm run verify`   | Ejecuta en orden `check`, `lint`, `test`, `build` y `test:e2e`                             |

Para revisar el sitio compilado desde un celular conectado a la misma red Wi-Fi local (abriendo temporalmente el puerto si el cortafuegos de Fedora lo bloquea):

```bash
npm run build && npm run preview -- --host 0.0.0.0 --port 4321
```

## Convenciones de nombres y código

- **Archivos y carpetas:** componentes Astro y vistas en `PascalCase.astro` (`CourseCard.astro`, `HomeView.astro`); módulos TypeScript, scripts y hojas de estilo en `kebab-case` (`locale-storage.ts`, `tokens.css`); rutas según las convenciones de `src/pages/`.
- **Responsabilidad única y tamaño:** separa datos (`src/data/`), traducciones (`src/i18n/`), lógica de cliente (`src/scripts/`), estilos (`src/styles/`), vistas (`src/views/`) y componentes (`src/components/`). Ningún archivo en `src/` debe superar `150` líneas.
- **Tipado estricto:** no uses `any` ni desactives reglas de TypeScript o ESLint sin justificación técnica documentada.
- **Estilos por sección:** mantén los valores de color, radios, bordes, sombras y tiempos en `src/styles/tokens.css`. Las reglas específicas de los programas viven en `src/styles/programs-section.css`; limita el amarillo al acento y al bloque infantil, y verifica el contraste AA de sus combinaciones.
- **Contenedor y WhatsApp flotante:** usa `.container-page` para centrar secciones con padding lateral simétrico de `--space-gutter-safe`; reserva el control únicamente en vertical con `--space-wa-clearance` y el padding inferior del pie, nunca en los laterales.

## Galerías fotográficas y activos

- Organiza las imágenes en `src/assets/images/gallery/home/`, `children/` o `teens-adults/` con nombres secuenciales en minúsculas y sin metadatos personales.
- `src/data/galleries.ts` descubre los archivos automáticamente; `PhotoCarousel.astro` genera variantes AVIF/WebP con `astro:assets` y abre cada foto en un `<dialog>` nativo accesible. Para ajustes de recorte y pasos operativos consulta [`../AGENTS.md`](../AGENTS.md).
- El enlace de Google Maps se deriva de `src/data/institute.ts` en `src/data/links.ts`; conserva siempre el nombre oficial y la nomenclatura exacta sin coordenadas no verificadas.

## Reglas DRY y de limpieza

- **Cero datos ni colores sueltos:** consume todos los datos institucionales desde `src/data/`, los textos desde `src/i18n/` y los colores, medidas y tiempos desde `src/styles/tokens.css`.
- **Veracidad estricta:** publica únicamente información oficial vigente del instituto; nunca publiques precios, matrículas, horarios, duraciones, tamaño de grupos, medios de pago, cuentas bancarias, la licencia `0858` ni referencias a Moodle, ni inventes testimonios, biografías o coordenadas.
- **Repositorio impecable:** no dejes código muerto, íconos o claves de traducción sin usar, dependencias huérfanas, capturas temporales ni copias `*.bak`.

## Pruebas

- **Unitarias (`tests/unit/`):** validan detección de idioma, mapa de rutas, enlaces oficiales (`tel:`, `mailto:`, `wa.me`, Google Maps, redes), favicons binarios reproducibles, simetría y uso real del 100 % de claves/componentes/íconos, tokens de paleta, contrastes WCAG AA y límite de `<= 150` líneas por archivo.
- **Extremo a extremo (`tests/e2e/`):** validan en Chromium y Firefox las 6 rutas localizadas, `/`, `/404`, `robots.txt` y `sitemap-index.xml`; ausencia de errores o advertencias de consola y 404 de red; primera vista móvil integrada en `375×667` y separación armónica entre banner, carrusel `4:3` y tarjeta del lema; avance infinito de `3 s`, pausa y reanudación con el reloj simulado de Playwright (`page.clock`) con y sin `prefers-reduced-motion`; deslizamiento táctil y zoom `<dialog>` con retorno de foco; 9 resoluciones (`320×568`, `360×800`, `375×667`, `768×1024`, `844×390`, `1280×720`, `1440×900`, `1920×1080` y `3840×2160`); degradación si JavaScript está desactivado o falla; y cumplimiento WCAG 2.2 AA con `axe-core`.

## Formato de commits

Usa **Conventional Commits** en minúsculas y modo imperativo:

```text
<tipo>(<alcance opcional>): <descripción breve>
```

Tipos habituales: `feat`, `fix`, `refactor`, `style`, `test`, `docs`, `chore`.

## Despliegue y publicación de cambios en GitHub Pages

El sitio se publica automáticamente mediante GitHub Actions (`.github/workflows/deploy.yml`: `actions/checkout@v7`, `withastro/action@v6` con Node.js 24 y `actions/deploy-pages@v5`) en `https://ianlain.github.io/instituto-ingles/` cada vez que llegan cambios a `main` (o manualmente con `workflow_dispatch`).

Para publicar un cambio:

1. Verifica y limpia localmente:
   ```bash
   npm run verify && npm run clean
   ```
2. Confirma tus cambios siguiendo Conventional Commits y súbelos a `main`:
   ```bash
   git add -A
   git commit -m "feat: descripción breve del cambio"
   git push origin main
   ```
3. Supervisa el flujo con `gh run watch` y comprueba la URL pública `https://ianlain.github.io/instituto-ingles/`. Si en el futuro el sitio pasa a un dominio propio en la raíz, actualiza únicamente `SITE_URL` y `SITE_BASE = '/'` en `src/data/site.ts` y ejecuta `npm run icons`.

## Lista de verificación antes de entregar un cambio

- [ ] No se inventó ningún dato no oficial ni se duplicaron textos, rutas o colores.
- [ ] Ningún archivo en `src/` supera `150` líneas ni quedó código, ícono o clave sin usar.
- [ ] Si cambió la estructura o algún flujo, se actualizaron `ARCHITECTURE.md`, `CONTRIBUTING.md` y `AGENTS.md`.
- [ ] `npm run verify` finaliza con cero errores y cero advertencias.
- [ ] `npm run clean` conserva intactas todas las imágenes y recursos (`src/assets/images/` y `public/`) y deja `git status --ignored` solo con `node_modules/` ignorado.
