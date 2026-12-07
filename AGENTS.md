# Manual para agentes de IA (`AGENTS.md`)

Guía operativa para modificar este repositorio sin romper su arquitectura, accesibilidad ni tipado. Para entender el diseño interno consulta [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) y para entorno, convenciones y commits consulta [`docs/CONTRIBUTING.md`](./docs/CONTRIBUTING.md).

## Mapa rápido: «quiero cambiar X → edita el archivo Y»

| Quiero cambiar…                                                         | Edita…                                                                            |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Dominio público del sitio (`SITE_URL`)                                  | `astro.config.ts`                                                                 |
| Nombre, directora, teléfono, dirección o canal de YouTube               | `src/data/institute.ts`                                                           |
| Formato de enlaces `tel:`, `wa.me` o búsqueda de Google Maps            | `src/data/links.ts`                                                               |
| Canales mostrados en Contacto y en el pie de página                     | `src/data/contact.ts`                                                             |
| Lista u orden de niveles de cursos                                      | `src/data/courses.ts` + `src/i18n/es.ts` + `src/i18n/en.ts`                       |
| Bloques de resumen de oferta o públicos objetivo                        | `src/data/offer.ts` + `src/i18n/es.ts` + `src/i18n/en.ts`                         |
| Slugs de rutas por idioma (`/es/cursos/`, `/en/courses/`, etc.)         | `src/data/routes.ts`                                                              |
| Cualquier texto visible, `alt`, etiqueta `aria` o metadato SEO          | `src/i18n/es.ts` y `src/i18n/en.ts`                                               |
| Idiomas soportados o idioma por defecto                                 | `src/i18n/config.ts`                                                              |
| Colores, tipografías, sombras o escala tipográfica fluida               | `src/styles/tokens.css`                                                           |
| Estilos base y utilidades de layout (`container-page`, `section-space`) | `src/styles/global.css`                                                           |
| Logo, banner o fotografía de la directora                               | `src/assets/images/` (`logo_instituto.png`, `banner_instituto.jpg`, `sandra.png`) |
| Botón flotante de WhatsApp y su animación                               | `src/components/layout/WhatsAppFloat.astro`                                       |
| Datos estructurados `EducationalOrganization`                           | `src/components/layout/StructuredData.astro`                                      |

## Procedimientos paso a paso

### 1. Cambiar teléfono, dirección o enlaces oficiales

1. Actualiza el valor correspondiente en `src/data/institute.ts` (`phone.display`, `phone.e164`, `address.*` o `youtube`).
2. Si cambia la referencia de ubicación traducible (por ejemplo, «Al lado de la Iglesia de Guadalupe»), actualízala en `contact.address.landmark` dentro de `src/i18n/es.ts` y `src/i18n/en.ts`.
3. Verifica que `src/data/links.ts` siga generando enlaces limpios sin parámetros de rastreo y ajusta las aserciones correspondientes en `tests/`.

### 2. Editar o agregar un texto en ambos idiomas

1. Modifica o añade la clave en `src/i18n/es.ts` (que define el tipo `Dictionary`).
2. Añade exactamente la misma clave en `src/i18n/en.ts` (`satisfies Dictionary` hará fallar `npm run check` si falta o sobra).
3. Consume la clave desde el componente o vista mediante `getDictionary(lang)`. Si eliminas un uso, borra también la clave de ambos diccionarios.

### 3. Agregar un curso

1. En `src/i18n/es.ts` y `src/i18n/en.ts`, agrega el nuevo código bajo `courses.levels.items` con `name` y `description` (basada en el MCER).
2. En `src/data/courses.ts`, añade el código al arreglo `COURSES` en la posición deseada. No toques `CourseCard.astro` ni `LevelsGrid.astro`: se renderizan automáticamente desde `COURSES`.

### 4. Reemplazar una imagen

1. Sustituye el archivo en `src/assets/images/` conservando el nombre (`logo_instituto.png`, `banner_instituto.jpg` o `sandra.png`) o actualiza su importación.
2. Revisa que `alt` en `src/i18n/es.ts` y `src/i18n/en.ts` (`images.*`) describa fielmente la nueva imagen (incluido cualquier texto incrustado).
3. Comprueba que las proporciones y `widths`/`sizes` en el componente (`HeroSection.astro`, `DirectorSection.astro`, `Header.astro`, `Footer.astro`, `Favicons.astro`) no recorten rostros ni textos.

### 5. Cambiar un color de la paleta

1. Edita únicamente las variables `--color-*` en `src/styles/tokens.css`.
2. Comprueba el contraste WCAG 2.2 AA (>= 4.5:1 en texto normal, >= 3:1 en texto grande y controles) de todas las combinaciones donde participe el color antes de dar por bueno el cambio.

### 6. Agregar un componente

1. Ubícalo según su alcance: `src/components/ui/` si es genérico, `layout/` si pertenece al armazón global, o `home/`, `courses/`, `contact/` si pertenece a una sección.
2. Tipa explícitamente `interface Props`, recibe `lang: Locale` cuando necesite traducciones, usa solo clases derivadas de `tokens.css` y mantén el archivo por debajo de ~150 líneas.
3. Si requiere interacción en el navegador, crea un módulo independiente en `src/scripts/` e impórtalo con `<script>` para preservar el code splitting.

## Reglas obligatorias y prohibiciones

- **Prohibido inventar datos:** no añadas precios, horarios, correos, redes sociales, testimonios, cifras, entidad certificadora, biografías ni coordenadas geográficas no autorizadas.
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
