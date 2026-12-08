# Manual para agentes de IA (`AGENTS.md`)

Guía operativa para modificar este repositorio sin romper su arquitectura, accesibilidad ni tipado. Para entender el diseño interno consulta [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) y para entorno, convenciones y commits consulta [`docs/CONTRIBUTING.md`](./docs/CONTRIBUTING.md).

## Mapa rápido: «quiero cambiar X → edita el archivo Y»

| Quiero cambiar…                                                                 | Edita…                                                                                                |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Dominio público del sitio (`SITE_URL`)                                          | `astro.config.ts`                                                                                     |
| Nombre, fundación, licencias, teléfonos, correo, dirección, Instagram o YouTube | `src/data/institute.ts`                                                                               |
| Formato único del título de pestaña y Open Graph (`formatPageTitle`)            | `src/data/institute.ts`                                                                               |
| Formato de enlaces `tel:`, `mailto:`, `wa.me`, `@handle` o Google Maps          | `src/data/links.ts`                                                                                   |
| Tarjetas mostradas en Contacto y datos de contacto del pie de página            | `src/data/contact.ts`                                                                                 |
| Programas académicos oficiales e íconos/mensajes asociados                      | `src/data/programs.ts` + `src/i18n/courses-{es,en}.ts`                                                |
| Lista u orden de niveles MCER                                                   | `src/data/courses.ts` + `src/i18n/courses-{es,en}.ts`                                                 |
| Slugs de rutas por idioma (`/es/cursos/`, `/en/courses/`, etc.)                 | `src/data/routes.ts`                                                                                  |
| Cualquier texto visible, mensaje de WhatsApp, `alt`, `aria` o metadato SEO      | `src/i18n/{es,en}.ts` y `src/i18n/courses-{es,en}.ts`                                                 |
| Idiomas soportados o idioma por defecto                                         | `src/i18n/config.ts`                                                                                  |
| Banner, carrusel y CTA unificado de Inicio                                      | `src/components/home/HeroSection.astro` + `src/views/HomeView.astro`                                  |
| Colores, tipografías, sombras o escala tipográfica fluida                       | `src/styles/tokens.css`                                                                               |
| Estilos base y utilidades de layout (`container-page`, `section-space`)         | `src/styles/global.css`                                                                               |
| Logo, banner o fotografía de la directora                                       | `src/assets/images/` (`logo_instituto.png`, `banner_instituto.png`, `sandra.png`)                     |
| Fotos de carruseles de Inicio y Cursos                                          | `src/assets/images/gallery/{home,children,teens-adults}/` + `src/data/galleries.ts`                   |
| Favicons estables (`favicon.ico`, PNG, `apple-touch-icon`, `site.webmanifest`)  | `scripts/generate-favicons.ts` (`npm run icons` → `public/`) + `src/components/layout/Favicons.astro` |
| Botón flotante de WhatsApp y su animación                                       | `src/components/layout/WhatsAppFloat.astro`                                                           |
| Datos estructurados `WebSite` y `EducationalOrganization`                       | `src/components/layout/StructuredData.astro`                                                          |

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

1. Edita únicamente las variables `--color-*` en `src/styles/tokens.css` y ejecuta `npm run icons` si cambió el color de tema o fondo del `site.webmanifest`.
2. Comprueba el contraste WCAG 2.2 AA (>= 4.5:1 en texto normal, >= 3:1 en texto grande y controles) de todas las combinaciones donde participe el color antes de dar por bueno el cambio.

### 6. Agregar un componente

1. Ubícalo según su alcance: `src/components/ui/` si es genérico, `layout/` si pertenece al armazón global, o `home/`, `courses/`, `contact/` si pertenece a una sección.
2. Tipa explícitamente `interface Props`, recibe `lang: Locale` cuando necesite traducciones, usa solo clases derivadas de `tokens.css` y mantén el archivo por debajo de ~150 líneas.
3. Si requiere interacción en el navegador, crea un módulo independiente en `src/scripts/` e impórtalo con `<script>` para preservar el code splitting. El zoom de galerías usa `photo-carousel-lightbox.ts` y el diálogo nativo reutilizable.

### 7. Agregar o reemplazar fotos de carrusel

1. Copia las imágenes autorizadas a `src/assets/images/gallery/home/`, `children/` o `teens-adults/` con nombres secuenciales en minúsculas (`home-03.jpg`, `children-06.jpg`). No muevas los originales.
2. Elimina metadatos personales de las copias y conserva su orientación. El componente `PhotoCarousel.astro` descubre los archivos automáticamente; no edites `src/data/galleries.ts` al añadir o quitar una foto.
3. Revisa cada foto en su encuadre 4:3. Si una imagen panorámica corta rostros o contenido importante, cambia su punto focal en los datos de imagen y comprueba ambos idiomas; no retoques ni inventes contenido.
4. Actualiza las pruebas de recuento solo si cambia el conjunto intencional de fotos y verifica controles configurables, zoom con diálogo nativo, foco, alternativas, movimiento reducido y degradación sin JavaScript.
5. Si ajustas la lógica de carga o el ritmo, modifica `src/scripts/photo-carousel.ts` y su prueba E2E; la transición visual se controla desde `src/styles/tokens.css`.

## Reglas obligatorias y prohibiciones

- **Prohibido publicar datos variables, obsoletos o inventados:** no publiques tarifas, matrícula, descuentos, devoluciones, cuentas bancarias, horarios, duración de niveles/programas, intensidad horaria, tamaño de grupos ni referencias a plataformas virtuales inactivas; tampoco inventes testimonios, biografías ni coordenadas geográficas.
- **Prohibido romper contraste o paleta:** no escribas colores hexadecimales/RGB fuera de `src/styles/tokens.css` y **nunca** pongas texto vinotinto sobre fondo azul ni texto azul sobre fondo vinotinto.
- **Prohibido duplicar páginas por idioma:** una sola vista/componente sirve a `es` y `en` recibiendo `lang`.
- **Prohibido ensuciar el proyecto:** no agregues frameworks UI ni paquetes innecesarios, no crees copias `*.bak` / `*_v2`, no modifiques `README.md` (debe contener únicamente la línea del logo y el nombre) y no dejes artefactos de compilación o capturas tras finalizar.
- **Obligación documental:** cualquier cambio en estructura de carpetas, rutas, scripts o decisiones arquitectónicas **debe** reflejarse en el mismo cambio dentro de `AGENTS.md`, `docs/ARCHITECTURE.md` y `docs/CONTRIBUTING.md` sin duplicar texto entre ellos.

## Verificación obligatoria tras cualquier cambio

Ejecuta siempre antes de terminar:

```bash
npm run verify && npm run clean
```

`npm run verify` debe completar `check`, `lint`, `test`, `build` y `test:e2e` sin errores ni advertencias, y `git status --ignored` debe confirmar que solo `node_modules/` permanece como directorio ignorado.
