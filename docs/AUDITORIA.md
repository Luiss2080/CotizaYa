# Auditoría de CotizaYa (24/12/2026)

Revisión de punta a punta: código, capturas en la vista web (celular 412×915 y tablet 820×1180, tema claro y
oscuro, las tres cuentas de [CREDENCIALES.md](CREDENCIALES.md)), comparación con CrucePass y cumplimiento de cada
documento de `docs/`. La app funciona sin conexión y sin servidor: no hay rutas HTTP que proteger. Los permisos por
rol se aplican en la navegación (`Stack.Protected` en `app/_layout.tsx`, grupo `configurar`) y en `src/lib/roles.ts`.
Los montos y estados se recalculan en la base dentro de transacciones (`src/db/cotizaciones.ts`).

## 1. Hallazgos

| # | Área | Hallazgo | Gravedad | Arreglo |
|---|---|---|---|---|
| 1 | Navegación | Si `onInit` de `SQLiteProvider` cambia en cada render, la base se cierra y se reabre al cambiar tema, letra o perfil, y la navegación vuelve sola al Inicio. | Alta | `onInit` con `useCallback([tienda, tiendaNueva])` en `app/_layout.tsx`. Verificado en Preferencias: al cambiar tema y tamaño de letra la ruta sigue en `/preferencias`. |
| 2 | Datos | Al borrar un pago de una cotización «cobrada», el estado quedaba en cobrada con saldo. | Alta | `estadoTrasPagos` en `src/lib/cotizacion.ts` la devuelve a terminada, en trabajo o aprobada según sus fechas. Pruebas en `cotizacion.test.ts` y `cotizaciones.test.ts`. |
| 3 | Datos | Las bases de la versión anterior no tenían `token` ni `numero`: el índice único del token fallaba al migrar. | Alta | La migración v2 rellena token, número de cotización y número de recibo antes de crear el índice (`src/db/schema.ts`). Prueba de migraciones idempotentes y sin carreras (`migraciones.test.ts`). |
| 4 | Reglas | RP-04: cada apertura del enlace podía generar un aviso. | Media | `registrarApertura` devuelve si es la primera; solo esa llama a `avisarAhora` (`app/aprobar/[token].tsx`, guardia con `useRef`). Prueba «solo la primera apertura avisa». |
| 5 | Pantallas | En la fila de cotización el trabajo y el número se cortaban en celular. | Media | `FilaCotizacion`: trabajo en su línea y «COT-0000 · fecha» debajo. |
| 6 | Pantallas | En Nueva cotización (celular) el bloque de partidas iba después del descuento, y el selector de cliente no se parecía a los demás campos. | Media | Orden Cliente → Partidas → Descuento (en tablet, dos columnas); selector en pastilla `bg-fondo` con círculo de ícono. |
| 7 | Pantallas | Chip «Esperando» del Inicio cortado con montos con centavos. | Baja | `montoCorto` redondea a entero (`format.test.ts`). |
| 8 | Pantallas | Seguimiento repetía la insignia de estado en cada fila. | Baja | `sinEstado` en las vigentes; solo las vencidas muestran su insignia. |
| 9 | Pantallas | Filtros de la lista en un orden que no seguía el avance de la cotización. | Baja | Todas → Esperando → Aceptadas → Por cobrar → Cobradas → Vistas → Vencidas → Rechazadas (`FILTROS` en `src/db/listados.ts`). |
| 10 | Textos | Pago único llamado «Anticipo», «1 unidad × …» repetido en cada partida, fecha de la firma en ISO, botón «Escribir partida» cortado y estado vacío «Todavía no hay registros». | Baja | «Pago» si es el único, unidad solo si no es «unidad», fecha corta, botón «A mano» y «Todavía no hay cotizaciones». |
| 11 | Pruebas | Respaldo y restauración sin prueba. | Media | `src/db/__tests__/respaldo.test.ts`: ida y vuelta a una base limpia y archivos inválidos. |
| 12 | Seguridad | Contraseñas con sal y 1.000 rondas de SHA-256 (`src/lib/hash.ts`), límite de intentos en el login (`intentos.ts`), consultas con parámetros, token de aprobación con 16 bytes aleatorios (`bytesAleatorios`), cuentas demo y acceso rápido solo con `__DEV__`. | — | Sin cambios. |
| 13 | Rendimiento | Lista de cotizaciones por páginas (`PAGINA`) con conteos y total en SQL: 1.000 cotizaciones se buscan, cuentan y paginan en la prueba de volumen. | — | `listados.test.ts`. |
| 14 | Accesibilidad | Tema claro, oscuro o el del sistema; letra Normal, Grande y Muy grande; animaciones que respetan «Reducir movimiento»; botones de 44 px o más con `accessibilityLabel`. | — | Contraste AA en `paleta.test.ts`, escala en `escala.test.ts`. |
| 15 | Textos | En tú, sin emojis (íconos vectoriales), «Síguenos en redes» con íconos reales en el pie del login. | — | Sin cambios. |

Comparación con CrucePass: misma fórmula (foto de cabecera con degradado, hoja blanca solapada con curva, radios
24/18/999, campos en pastilla con ícono, botones con degradado, diálogos propios, estados vacíos ilustrados, barra
inferior flotante con botón central «Cotizar»). Variación de CotizaYa: color índigo, botón central para cotizar,
avance de la cotización en 5 pasos (Enviada → Aceptada → En trabajo → Terminada → Cobrada) y partidas separadas en
materiales y mano de obra.

## 2. Cumplimiento de documentos

Estados: **hecho** (ya estaba), **hecho ahora** (en esta vuelta), **imposible aquí** (necesita un teléfono físico,
un servidor externo o una decisión del usuario).

### ROADMAP.md, PLANNING.md, PLAN.md y BACKLOG.md (tareas)

| Ítem | Estado | Dónde / prueba |
|---|---|---|
| F1-T1 Instalar y abrir en Expo Go | Imposible aquí (teléfono) | Probado con `npx expo start --web` |
| F1-T2 Alta, lista y detalle en modo avión | Imposible aquí (teléfono) | La app no usa red: todo es SQLite local |
| F1-T3 Base que se crea y migra sola | Hecho ahora | `src/db/index.ts`, `schema.ts`, `migraciones.test.ts` |
| F1-T4 Editar con el mismo formulario y validación | Hecho ahora | `app/cotizacion.tsx` (`?id=`), `app/cliente.tsx`, `app/item.tsx`, `validacion.test.ts` |
| F1-T5 Borrar con confirmación y datos relacionados | Hecho ahora | `borrarCotizacion` (partidas, pagos y aperturas en cascada), `borrarCliente`, `borrarItem`, `borrarPago` con «Deshacer» |
| F1-T6 Pruebas de edición y borrado | Hecho ahora | `cotizaciones.test.ts`, `listados.test.ts` |
| F1-T7 ESTADO y CHANGELOG | Hecho ahora | `docs/ESTADO.md`, `CHANGELOG.md` |
| F2-T1 `catalogo` y `clientes` | Hecho ahora | `schema.ts`, `src/db/catalogo.ts`, `clientes.ts` |
| F2-T2 RP-01 con pruebas | Hecho ahora | La partida copia descripción y precio; prueba «RP-01» en `cotizaciones.test.ts` |
| F2-T3 Catálogo con búsqueda y selector en la cotización | Hecho ahora | `app/catalogo.tsx`, `SelectorCatalogo.tsx`, `EditorPartida.tsx` |
| F2-T4 Estados vacíos, carga y error | Hecho ahora | `EstadoVacio` con ilustración, catálogo sugerido, `Cargando`, avisos de error |
| F2-T5 Verificación de HU-01 en teléfono | Imposible aquí (teléfono) | Verificado en la vista web (capturas) |
| F2-T6 `negocio` | Hecho ahora | `src/db/negocio.ts`, `app/negocio.tsx` (logo, nombre, teléfono, dirección, condiciones, vigencia) |
| F2-T7 RP-02 con pruebas | Hecho ahora | `htmlCotizacion` sin logo, `documentos.test.ts` |
| F2-T8 Ajustes del negocio y Compartir | Hecho ahora | `app/negocio.tsx`, `usePdf.ts`, botón «Compartir el PDF» y menú del detalle |
| F2-T9 Estados de HU-02 | Hecho ahora | Logo > 700 KB rechazado con mensaje, «Ver un PDF de muestra» |
| F2-T10 Verificación de HU-02 en teléfono | Imposible aquí (teléfono) | Vista web |
| F2-T11 `token`, `estado`, `aprobada_en` | Hecho ahora | `schema.ts` (índice único del token) |
| F2-T12 RP-03 con pruebas | Hecho ahora | `puedeResponder` en `src/lib/cotizacion.ts`; pruebas «RP-03» |
| F2-T13 Página de la cotización y Copiar enlace | Hecho ahora | `app/aprobar/[token].tsx` (aprobar con nombre y firma, rechazar con motivo), «Copiar enlace» con expo-clipboard |
| F2-T14 Servidor del enlace | Imposible aquí (servidor) | Ver nota 1 |
| F2-T15 Estados de HU-03 | Hecho ahora | Mensajes de enlace vencido o ya respondido, nombre obligatorio |
| F2-T16 Verificación de HU-03 en teléfono | Imposible aquí (teléfono) | Vista web: aprobación en persona probada |
| F3-T1 `aperturas` | Hecho ahora | `schema.ts`, `registrarApertura` |
| F3-T2 RP-04 con pruebas | Hecho ahora | Prueba «solo la primera apertura avisa» |
| F3-T3 Marca Vista en lista y detalle | Hecho ahora | Ojo «Vista» en `FilaCotizacion`, «La abrió por primera vez el …» en `Resumen.tsx`, filtro «Vistas» |
| F3-T4 Servidor de aperturas | Imposible aquí (servidor) | Nota 1 |
| F3-T5 Estados de HU-04 | Hecho ahora | «Todavía no la abrió desde la página de la cotización» |
| F3-T6 Verificación de HU-04 en teléfono | Imposible aquí (teléfono) | Vista web |
| F3-T7 `ultimo_contacto` | Hecho ahora | `marcarContacto` al enviar por WhatsApp |
| F3-T8 RP-05 con pruebas | Hecho ahora | `listarSeguimiento`; prueba «RP-05» en `listados.test.ts` |
| F3-T9 Seguimiento con WhatsApp | Hecho ahora | `app/seguimiento.tsx` (vigentes y vencidas, «N días sin respuesta», Enviar/Insistir) |
| F3-T10 Estados de HU-05 | Hecho ahora | «Todo respondido» |
| F3-T11 Verificación de HU-05 en teléfono | Imposible aquí (teléfono) | Vista web |
| F3-T12 `pagos` | Hecho ahora | `schema.ts`, `registrarPago`, `borrarPago` |
| F3-T13 RP-06 con pruebas | Hecho ahora | `validarPago`; pruebas «RP-06» en `cotizacion.test.ts` y `cotizaciones.test.ts` |
| F3-T14 Sección Pagos en el detalle | Hecho ahora | `src/components/detalle/Pagos.tsx`, `app/pago.tsx`, recibo PDF por pago |
| F3-T15 Estados de HU-06 | Hecho ahora | «Todavía no hay pagos», aviso de monto mayor al saldo |
| F3-T16 Verificación de HU-06 en teléfono | Imposible aquí (teléfono) | Vista web |
| F4-T1 Datos de ejemplo y guía de una página | Hecho ahora | `src/lib/demo.ts`, `src/db/demo.ts`, [GUIA-DE-USO.md](GUIA-DE-USO.md) |
| F4-T2 Respaldo y restauración | Hecho ahora | `app/respaldo.tsx`, `src/lib/respaldo.ts`, `respaldo.test.ts` |
| F4-T3 Generar el APK | Imposible aquí (decisión del usuario: EAS o compilación local) | `app.json` listo |
| F4-T4 a F4-T6 Piloto con clientes | Imposible aquí (clientes reales) | — |
| F4-T7 Íconos, nombre, textos y capturas | Hecho ahora | `app.json`, `assets/images/marca/`, `docs/capturas/` |
| F4-T8 Release v1.0.0 | Imposible aquí (decisión del usuario) | — |
| PLAN: entrevistas, problema y precio | Imposible aquí (usuario) | — |
| PLAN: probar pantallas de muestra | Hecho ahora | Capturas en `docs/capturas/` |

### SPEC.md y PROPUESTA.md (reglas, historias y requisitos)

| Ítem | Estado | Dónde / prueba |
|---|---|---|
| RB-01 Campos obligatorios | Hecho ahora | `src/lib/validacion.ts` (cliente, trabajo, al menos una partida), `validacion.test.ts` |
| RB-02 Montos ≥ 0 en bolivianos | Hecho ahora | `validarPrecio`, `formatearMonto` |
| RB-03 Fechas ISO, vista local | Hecho | `src/lib/fechas.ts`, `calendario.test.ts` |
| RB-04 Confirmar antes de borrar o anular | Hecho ahora | Diálogos propios en cotización, cliente, ítem, pago y rechazo |
| RB-05 Totales calculados | Hecho ahora | `totalDe`, `saldoCotizacion`, `estadoTrasPagos` |
| HU-01 flujo, borde, persistencia, validación | Hecho ahora | `SelectorCatalogo` + `EditorPartida` (precio editable en la partida), prueba RP-01, SQLite |
| HU-02 flujo, borde, persistencia, validación | Hecho ahora | `htmlCotizacion` (logo, cliente, partidas, total, vigencia, condiciones, firma), `documentos.test.ts` |
| HU-03 flujo y borde | Hecho ahora (en persona y respuesta «ACEPTO») | `app/aprobar/[token].tsx`; el enlace remoto necesita servidor (nota 1) |
| HU-04 flujo y borde | Hecho ahora (aperturas en este teléfono) | Primera apertura con fecha y hora; avisos sin repetir. Remoto: nota 1 |
| HU-05 flujo, borde, persistencia | Hecho ahora | `app/seguimiento.tsx`, prueba RP-05 |
| HU-06 flujo, borde, persistencia, validación | Hecho ahora | `app/pago.tsx`, prueba RP-06 |
| Casos borde: base vacía, textos largos, caracteres especiales | Hecho ahora | Cuenta `diego` (vacía), `numberOfLines`, consultas con parámetros |
| Permiso de avisos denegado | Hecho ahora | `src/ui/notificaciones.ts` sigue sin avisos y lo explica en Preferencias |
| Cierre en medio de un guardado | Hecho ahora | Cada guardado en `withTransactionAsync` |
| Cambio de fecha o zona | Hecho | Fechas locales en `src/lib/fechas.ts`; la vencida se calcula al leer |
| Sin conexión, español, 1.000 registros, 44 px, datos borrables | Hecho ahora | Sin red; `listados.test.ts`; «Borrar todo» en Respaldo (`vaciarDatos`, doble confirmación) |
| Capacidades: expo-sqlite, expo-print, expo-sharing, expo-notifications, Linking | Hecho ahora | `package.json`, `usePdf.ts`, `useWhatsApp.ts` |
| Mensajes estándar (§12) | Hecho ahora | En tú: «No se pudo guardar. Intenta de nuevo.», «Completa este campo.» |
| Criterios 1.0: tsc y test | Hecho ahora | `npx tsc --noEmit`, `npx expo lint`, `npm test` en 0 |
| Criterios 1.0: APK, piloto | Imposible aquí | — |
| PROPUESTA §8 Servidor | Imposible aquí (decisión) | Anotado en PROPUESTA §8 |

### PANTALLAS.md, DATOS.md, PLAN-CRUCEPASS.md, IMAGENES-CODEX.md y ESTADO.md

| Ítem | Estado | Dónde |
|---|---|---|
| Mapa de navegación y pantallas HU-01 a HU-06 | Hecho ahora | Las rutas sugeridas quedaron como `app/catalogo.tsx`, `app/negocio.tsx`, `app/aprobar/[token].tsx`, `app/seguimiento.tsx`, `app/pago.tsx` y el detalle `app/cotizacion/[id].tsx` |
| Lista, alta y detalle | Hecho ahora | `app/cotizaciones.tsx`, `app/cotizacion.tsx`, `app/cotizacion/[id].tsx` |
| Tablas `clientes`, `catalogo`, `cotizaciones`, `items`, `aperturas`, `pagos` | Hecho ahora | `src/db/schema.ts` |
| Integridad RP-01 a RP-06 en `src/lib/` y en la base | Hecho ahora | Reglas en `src/lib/cotizacion.ts` y recomprobadas en transacción en `src/db/cotizaciones.ts` |
| Índices por `_id` y fechas | Hecho ahora | `schema.ts` |
| Respaldo, datos mínimos, borrar con sus archivos | Hecho ahora | `respaldo.ts`; el logo y la firma viven en la base, se borran con ella |
| Fórmula CrucePass (PLAN-CRUCEPASS) | Hecho ahora | `src/ui/*`, `src/components/*` |
| Notificaciones con insignia, estadísticas con gráficos, historial con chips y fecha, favoritos | Hecho ahora | `app/avisos.tsx`, `app/estadisticas.tsx`, `app/cotizaciones.tsx`, clientes favoritos |
| Ayuda, contacto, reclamos con estado | Hecho ahora | `app/ayuda.tsx`, `app/reclamos.tsx` |
| Perfil, preferencias, seguridad, términos, bienvenida de 3 pasos | Hecho ahora | `app/ajustes.tsx` (perfil con avatar y cambio de contraseña en hojas), `app/preferencias.tsx`, `app/acerca.tsx`, `app/bienvenida.tsx` |
| Menús de acciones, deslizar, ordenar, compartir, «Deshacer» | Hecho ahora | `HojaApp`, `FilaDeslizable`, menú de orden, CSV, `Toast` con «Deshacer» |
| Entradas escalonadas, contadores, esqueletos, tirar para actualizar | Hecho ahora | `Aparece`, `ContadorMonto`, esqueleto de `Cargando.tsx`, `RefreshControl` |
| Celular y tablet | Hecho ahora | `useDiseno`: contenido centrado hasta 960 px, 2 columnas en listas y formularios |
| IMAGENES-CODEX: lista de control | Hecho ahora | Revisadas una por una; un commit «Imagen: …» por archivo |
| ESTADO.md | Hecho ahora | Actualizado |

### PRUEBAS.md

| Ítem | Estado | Dónde |
|---|---|---|
| CB-01 a CB-05 | Hecho ahora | Pruebas de `src/db/__tests__` y vista web (cuenta `diego` para la base vacía) |
| CP-01a..c a CP-06a..c | Hecho ahora | Pruebas de reglas y consultas; vista web |
| CP-0Xd en modo avión, CP-03d/CP-04d reconectar | Imposible aquí (teléfono; sin servidor no hay reintentos) | — |
| Denegar cada permiso | Imposible aquí (teléfono) | Programado: avisos y selector de archivos con alternativa |
| 1.000 registros | Hecho ahora | `listados.test.ts` |
| Actualizar sin perder datos | Hecho ahora | `migraciones.test.ts`, relleno de token y números en v2 |
| Respaldo y restauración | Hecho ahora | `respaldo.test.ts` |
| Textos revisados | Hecho ahora | En tú, sin emojis |
| Casos en un Android real | Imposible aquí (teléfono) | — |

**Nota 1 — enlace remoto.** Para que el cliente abra el enlace desde su propio teléfono hace falta un servidor
público que guarde la cotización y reciba la respuesta (endpoint con el token de 16 bytes, vencimiento y reintentos
cuando vuelve la conexión). CotizaYa es 100 % local, así que hoy se aprueba sin servidor de dos formas: el cliente
revisa la página de la cotización en el teléfono del negocio y aprueba con su nombre y firma, o responde «ACEPTO» al
mensaje de WhatsApp (el PDF se comparte aparte) y se marca con «Aprobó». La página ya existe (`app/aprobar/[token].tsx`):
publicarla en un hosting es una decisión del usuario.

## 3. Pendientes honestos
- Probar en un teléfono Android real: Expo Go, modo avión, permisos, avisos locales, compartir PDF y WhatsApp.
- APK, piloto con 1 a 3 clientes y release v1.0.0 (los hace el usuario).
- Enlace web de aprobación y aviso remoto de apertura (nota 1).

## Revisión final BRIEF7 (24/12/2026)

Recorrido en Expo web (puerto 8093) en celular 412×915 y tablet 820×1180, claro y oscuro, con las tres cuentas
(Ramiro dueño, Lucía ayudante, Diego negocio vacío), comparando con las capturas de CrucePass.

- **Login:** cabecera con imagen y velo, tarjeta superpuesta, campos con ícono, botón con degradado, «Acceso rápido
  de prueba» que solo rellena y «Síguenos en redes» con íconos reales. Nombre y eslogan propios. Sin hallazgos.
- **Inicio y menú:** 21 rutas recorridas sin errores de consola ni desbordes; barra inferior con el botón central
  Cotizar; estados vacíos ilustrados con Diego; tablet con inicio en dos columnas.
- **Acciones reales probadas:** nueva cotización con cliente y una partida a mano (queda COT-0015 «Esperando
  respuesta» y sube a 15 en la lista), nuevo cliente (aparece en Clientes) y exportar las cotizaciones en CSV (se
  descarga `cotizaya-cotizaciones-AAAA-MM-DD.csv`).
- **Corregido:** la fecha de aprobación, de rechazo, «Cliente desde», los reclamos, el aviso de restaurar respaldo y
  la fecha de aprobación del PDF tomaban el día de la marca en UTC; de noche (UTC−4) salía el día siguiente. Ahora
  usan la fecha local (`diaLocal`).
- **Verificación:** `tsc --noEmit` sin errores; `npm test` 18 suites y 78 pruebas en verde.
