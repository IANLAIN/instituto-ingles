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
3. **Instala dependencias del proyecto y el navegador de pruebas:**
   En Fedora no uses `npx playwright install --with-deps` (está diseñado para Debian/Ubuntu). Si faltan librerías gráficas del sistema para Chromium, instálalas con `dnf`:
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
| `npm run test:e2e` | Ejecuta E2E, responsive y axe-core con Playwright en Chromium y Firefox (`tests/e2e/`)     |
| `npm run clean`    | Elimina `dist/`, `.astro/` y artefactos temporales de pruebas                              |
| `npm run verify`   | Ejecuta en orden `check`, `lint`, `test`, `build` y `test:e2e`                             |

## Convenciones de nombres y código

- **Archivos y carpetas:** componentes Astro y vistas en `PascalCase.astro` (`CourseCard.astro`, `HomeView.astro`); módulos TypeScript, scripts y hojas de estilo en `kebab-case` (`locale-storage.ts`, `tokens.css`); rutas según las convenciones de `src/pages/`.
- **Responsabilidad única y tamaño:** separa datos (`src/data/`), traducciones (`src/i18n/`), lógica de cliente (`src/scripts/`), vistas (`src/views/`) y componentes (`src/components/`). Ningún archivo de código debe superar aproximadamente 150 líneas; si crece más, divídelo en submódulos cohesivos.
- **Tipado estricto:** no uses `any` ni desactives reglas de TypeScript o ESLint sin justificación técnica documentada.

## Galerías fotográficas

- Organiza las imágenes en `src/assets/images/gallery/home/`, `children/` o `teens-adults/`. Usa nombres secuenciales en minúsculas y añade copias sin mover los originales.
- `src/data/galleries.ts` descubre los archivos automáticamente; `PhotoCarousel.astro` genera variantes modernas con `astro:assets` y usa un diálogo nativo para el zoom. Revisa encuadre, texto alternativo y controles en ambos idiomas; agrega las claves de cierre/zoom a `src/i18n/es.ts` y `src/i18n/en.ts`.
- Añadir o quitar una foto no requiere editar código. Para los pasos de copia y limpieza consulta [`../AGENTS.md`](../AGENTS.md).
- El enlace de Maps se deriva de `src/data/institute.ts`; conserva el nombre oficial y la nomenclatura exacta en la consulta y nunca agregues coordenadas no verificadas.

## Reglas DRY y de limpieza

- **Cero datos ni colores sueltos:** no escribas teléfonos, direcciones, URLs, textos visibles ni códigos hexadecimales directamente en componentes; consúmelos desde `src/data/`, `src/i18n/` y `src/styles/tokens.css`.
- **Veracidad estricta:** incluye únicamente información oficial vigente del instituto; nunca publiques tarifas, matrículas, descuentos, devoluciones, cuentas bancarias, horarios, duraciones, intensidad horaria, tamaño de grupos ni plataformas virtuales inactivas, ni inventes testimonios, biografías o coordenadas.
- **Repositorio impecable:** no dejes código muerto, claves de traducción sin usar, dependencias huérfanas, capturas temporales ni copias `*.bak` / `*_old`. Mantén la raíz limitada a los archivos exigidos por las herramientas.

## Pruebas

- **Unitarias (`tests/unit/`):** validan detección de idioma, mapa de rutas, generación de enlaces oficiales, simetría y uso real de claves de traducción, ausencia de colores fuera de `tokens.css` y límite de tamaño de archivos.
- **Extremo a extremo (`tests/e2e/`):** validan las 6 rutas localizadas, detección y persistencia de idioma, degradación sin JavaScript en `/`, orden, enlaces y traducciones del CTA de Inicio, proporción y borde del banner, carruseles (autoplay, pausa, controles, movimiento reducido y galerías), enlaces de contacto, diseño responsive (320 px a 3840 px y móvil horizontal) y WCAG 2.2 AA con `axe-core`.

## Formato de commits

Usa **Conventional Commits** en minúsculas y modo imperativo:

```text
<tipo>(<alcance opcional>): <descripción breve>
```

Tipos habituales: `feat`, `fix`, `refactor`, `style`, `test`, `docs`, `chore`. Ejemplo: `feat(courses): add C2 level to course catalog`.

## Lista de verificación antes de entregar un cambio

- [ ] No se inventó ningún dato no oficial ni se duplicaron textos, rutas o colores.
- [ ] Ningún archivo de código supera las ~150 líneas ni quedó código o claves sin usar.
- [ ] Si cambió la estructura o algún flujo, se actualizaron `ARCHITECTURE.md`, `CONTRIBUTING.md` y `AGENTS.md`.
- [ ] `npm run verify` finaliza con cero errores y cero advertencias.
- [ ] `npm run clean` deja el árbol limpio (`git status --ignored` solo muestra `node_modules/` ignorado).
