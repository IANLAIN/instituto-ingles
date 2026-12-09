# Manual para agentes de IA (`AGENTS.md`)

Guía operativa para modificar este repositorio sin romper su arquitectura, accesibilidad ni tipado. Para entender el diseño interno consulta [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) y para entorno, convenciones y commits consulta [`docs/CONTRIBUTING.md`](./docs/CONTRIBUTING.md).

## Mapa rápido: «quiero cambiar X → edita el archivo Y»

| Quiero cambiar…                                                                 | Edita…                                                                                                         |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Dominio público (`SITE_URL`) y subruta base (`SITE_BASE`) de GitHub Pages       | `src/data/site.ts` (consumido por `astro.config.ts`, `scripts/` y `tests/`)                                    |
| Flujo de despliegue automático en GitHub Pages                                  | `.github/workflows/deploy.yml`                                                                                 |
| Nombre, fundación, licencias, teléfonos, correo, dirección, Instagram o YouTube | `src/data/institute.ts`                                                                                        |
| Formato único del título de pestaña y Open Graph (`formatPageTitle`)            | `src/data/institute.ts`                                                                                        |
| Formato de enlaces `tel:`, `mailto:`, `wa.me`, `@handle` o Google Maps          | `src/data/links.ts`                                                                                            |
| Tarjetas mostradas en Contacto y datos de contacto del pie de página            | `src/data/contact.ts`                                                                                          |
| Programas académicos oficiales e íconos/mensajes asociados                      | `src/data/programs.ts` + `src/i18n/courses-{es,en}.ts`                                                         |
| Estilo propio del Programa General Niños (sin alterar su contenido)             | `src/components/courses/ProgramsSection.astro` + `src/styles/programs-section.css` + `src/styles/tokens.css`   |
| Lista u orden de niveles MCER                                                   | `src/data/courses.ts` + `src/i18n/courses-{es,en}.ts`                                                          |
| Slugs de rutas por idioma (`/es/cursos/`, `/en/courses/`, etc.)                 | `src/data/routes.ts`                                                                                           |
| Cualquier texto visible, mensaje de WhatsApp, `alt`, `aria` o metadato SEO      | `src/i18n/{es,en}.ts` y `src/i18n/courses-{es,en}.ts`                                                          |
| Idiomas soportados o idioma por defecto                                         | `src/i18n/config.ts`                                                                                           |
| Banner a todo el ancho, carrusel `home` y tarjeta del lema/CTA de Inicio        | `src/components/home/HeroSection.astro` + `src/views/HomeView.astro`                                           |
| Colores, tipografías, contenedor, espaciados, sombras, radios y tiempos         | `src/styles/tokens.css`                                                                                        |
| Estilos base, utilidades de layout y entrada escalonada (`reveal`)              | `src/styles/global.css` + `src/scripts/reveal-sections.ts`                                                     |
| Contenedor compartido centrado y márgenes adaptables                            | `src/styles/global.css` + `src/styles/tokens.css`                                                              |
| Carrusel `4:3`, controles opcionales/pausa discreta y zoom `<dialog>`           | `src/components/ui/PhotoCarousel*.astro` + `src/scripts/photo-carousel*.ts` + `src/styles/photo-carousel*.css` |
| Logo, banner o fotografía de la directora                                       | `src/assets/images/` (`logo_instituto.png`, `banner_instituto.png`, `sandra.png`)                              |
| Fotos de carruseles de Inicio y Cursos                                          | `src/assets/images/gallery/{home,children,teens-adults}/` + `src/data/galleries.ts`                            |
| Favicons estables (`favicon.ico`, PNG, `apple-touch-icon`, `site.webmanifest`)  | `scripts/generate-favicons.ts` (`npm run icons` → `public/`) + `src/components/layout/Favicons.astro`          |
| Botón flotante de WhatsApp y su animación                                       | `src/components/layout/WhatsAppFloat.astro`                                                                    |
| Datos estructurados `WebSite` y `EducationalOrganization`                       | `src/components/layout/StructuredData.astro`                                                                   |

## Procedimientos paso a paso

### 1. Cambiar teléfonos, correo, dirección o enlaces oficiales

1. Actualiza el valor correspondiente en `src/data/institute.ts` (`phones.mobile`, `phones.landline`, `email`, `address.*`, `licenses.*`, `instagram` o `youtube`).
2. Si cambia la referencia de ubicación traducible (por ejemplo, «al lado de la Iglesia de Guadalupe»), actualízala en `contact.address.landmark` dentro de `src/i18n/es.ts` y `src/i18n/en.ts`.
3. Verifica que `src/data/links.ts` genere la búsqueda de Maps con el nombre oficial y la dirección exacta, sin coordenadas ni parámetros de rastreo, y ajusta las aserciones correspondientes en `tests/`.

### 2. Editar o agregar un texto en ambos idiomas

1. Modifica o añade la clave en `src/i18n/es.ts` (que define el tipo `Dictionary`).
2. Añade exactamente la misma clave en `src/i18n/en.ts` (`satisfies Dictionary` hará fallar `npm run check` si falta o sobra).
3. Consume la clave desde el componente o vista mediante `getDictionary(lang)`. Si eliminas un uso, borra también la clave de ambos diccionarios.

### 3. Agregar un nivel de curso

1. En `src/i18n/courses-es.ts` y `src/i18n/courses-en.ts`, agrega el nuevo código bajo `cefr.items` con `group` y `description` (basados en el MCER).
2. En `src/data/courses.ts`, añade el código al arreglo `COURSES` en la posición deseada. No toques `CourseCard.astro` ni `LevelsGrid.astro`: se renderizan automáticamente desde `COURSES`.

### 4. Reemplazar una imagen

1. Sustituye el archivo en `src/assets/images/` conservando el nombre (`logo_instituto.png`, `banner_instituto.png` o `sandra.png`) o actualiza su importación. Si reemplazaste `logo_instituto.png`, ejecuta `npm run icons` para regenerar todos los íconos estables en `public/` sin ampliar el original.
2. Revisa que `alt` en `src/i18n/es.ts` y `src/i18n/en.ts` (`images.*`) describa fielmente la nueva imagen (incluido cualquier texto incrustado).
3. Comprueba que las proporciones y `widths`/`sizes` en el componente (`HeroSection.astro`, `DirectorHero.astro`, `Header.astro`, `Footer.astro`) no recorten rostros ni textos ni pixelen la imagen.

### 5. Cambiar un color de la paleta

1. Edita únicamente los tokens de color en `src/styles/tokens.css` y ejecuta `npm run icons` si cambió el color de tema o fondo del `site.webmanifest`.
2. Conserva la paleta mate azul, vinotinto, blanco y ámbar; no añadas degradados, brillos, desenfoques ni sombras de color.
3. Comprueba el contraste WCAG 2.2 AA de cada combinación nueva. Sobre amarillo usa texto azul o vinotinto; nunca texto amarillo sobre blanco ni blanco sobre amarillo.

El bloque infantil se presenta con el token `--color-amber-light`, ondas SVG decorativas ocultas a tecnologías de asistencia y hasta tres formas geométricas. Su carrusel conserva sus controles y comportamiento; el marco blanco y la sombra azul sólida se limitan a ese bloque.

### 6. Agregar un componente

1. Ubícalo según su alcance: `src/components/ui/` si es genérico, `layout/` si pertenece al armazón global, o `home/`, `courses/`, `contact/` si pertenece a una sección.
2. Tipa explícitamente `interface Props`, recibe `lang: Locale` cuando necesite traducciones, usa solo clases y variables derivadas de `tokens.css` y mantén el archivo por debajo de ~150 líneas.
3. Si requiere interacción en el navegador, crea un módulo independiente en `src/scripts/` e impórtalo con `<script>` para preservar el code splitting; garantiza que el contenido siga visible si JavaScript está desactivado o falla.

### 7. Agregar o reemplazar fotos de carrusel

1. Copia las imágenes autorizadas a `src/assets/images/gallery/home/`, `children/` o `teens-adults/` con nombres secuenciales en minúsculas (`home-03.jpg`, `children-06.jpg`). No muevas los originales.
2. Elimina metadatos personales de las copias y conserva su orientación. `PhotoCarousel.astro` descubre los archivos automáticamente y ajusta su modo (`single` con 1 foto, `duo` con 2, `coverflow` con 3 o más) sin editar `src/data/galleries.ts`.
3. Revisa cada foto en su encuadre `4:3`. Si una imagen no `4:3` corta rostros o contenido importante, define su gravedad de recorte válida para `sharp` (`'north'`, `'east'`, `'attention'`, etc.) en `focalPoints` dentro de `src/data/galleries.ts` usando la raíz del nombre sin extensión (`'children-06'`); nunca retoques ni inventes contenido.
4. Actualiza las pruebas de recuento solo si cambia el conjunto intencional de fotos y verifica pausa discreta en Inicio (`showControls={false}`), controles completos en Cursos, swipe táctil, zoom `<dialog>`, retorno de foco, movimiento reducido y degradación sin JavaScript.
5. Si ajustas la lógica de temporizador o eventos, modifica `src/scripts/photo-carousel*.ts` y sus pruebas E2E con reloj simulado; las duraciones y curvas se controlan desde `src/styles/tokens.css`.

## Reglas obligatorias y prohibiciones

- **Prohibido publicar datos variables, obsoletos o inventados:** no publiques tarifas, matrícula, descuentos, devoluciones, medios de pago, cuentas bancarias, horarios, duración de niveles/programas, intensidad horaria, tamaño de grupos, la licencia `0858` ni referencias a Moodle o plataformas virtuales inactivas; tampoco inventes testimonios, biografías ni coordenadas geográficas.
- **Prohibido romper contraste o paleta:** no escribas colores hexadecimales/RGB fuera de `src/styles/tokens.css`; nunca pongas texto vinotinto sobre fondo azul, azul sobre vinotinto ni amarillo sobre blanco. Evita degradados, brillos, desenfoques y sombras coloreadas.
- **Contenedores y WhatsApp:** usa `.container-page` con relleno lateral simétrico y reserva para el botón flotante solo en vertical (`--space-wa-clearance` y espacio inferior del pie), nunca como carril lateral.
- **Prohibido duplicar páginas por idioma:** una sola vista/componente sirve a `es` y `en` recibiendo `lang`.
- **Prohibido ensuciar el proyecto:** no agregues frameworks UI ni librerías externas de carrusel o animación, no crees copias `*.bak` / `*_v2`, no modifiques `README.md` (debe contener únicamente la línea del logo y el nombre) y no dejes artefactos de compilación o capturas tras finalizar.
- **Obligación documental:** cualquier cambio en estructura de carpetas, rutas, scripts o decisiones arquitectónicas **debe** reflejarse en el mismo cambio dentro de `AGENTS.md`, `docs/ARCHITECTURE.md` y `docs/CONTRIBUTING.md` sin duplicar texto entre ellos.

## Verificación obligatoria tras cualquier cambio

Ejecuta siempre antes de terminar:

```bash
npm run verify && npm run clean
```

`npm run verify` debe completar `check`, `lint`, `test`, `build` y `test:e2e` sin errores ni advertencias, y `git status --ignored` debe confirmar que solo `node_modules/` permanece como directorio ignorado.
