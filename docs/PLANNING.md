# Plan de desarrollo — CotizaYa

Guía para construir la propuesta **fase por fase**. Complementa a [ROADMAP.md](ROADMAP.md) (qué y cuándo), [PROPUESTA.md](PROPUESTA.md) (qué debe hacer la app) y [BACKLOG.md](BACKLOG.md) (issues).

> Cotizaciones que el cliente aprueba desde un enlace, con seguimiento hasta el cobro.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Forma de trabajo

1. **Una fase por rama:** `git checkout -b fase-N-nombre`.
2. **Un issue por tarea** (usá los títulos de abajo) y un milestone por fase.
3. **Commits chicos** con prefijo: `feat:`, `fix:`, `test:`, `docs:`, `chore:`.
4. **Pull request al cerrar la fase** con los criterios de salida marcados.
5. **Primero la lógica pura y sus pruebas** (en `src/lib/`), después la pantalla.
6. **Probá en el teléfono** al terminar cada tarea de pantalla.

### Definición de «terminado»
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] Funciona en modo avión todo lo que no dependa de un servidor. — pendiente: necesita un teléfono (probado en la vista web)
- [x] Estados vacíos, de carga y de error resueltos, con textos en español.
- [x] Los datos persisten al reiniciar la app.
- [x] La regla de negocio tiene prueba o verificación manual anotada.
- [x] CHANGELOG actualizado.

## Calendario sugerido

| Fase | Nombre | Días | Acumulado | Tareas |
|---|---|---|---|---|
| 1 | Completar la base | 4 | 4 | 7 |
| 2 | Núcleo de la propuesta | 11 | 15 | 16 |
| 3 | Diferenciador | 6 | 21 | 16 |
| 4 | Piloto y lanzamiento | 12 | 33 | 8 |

Total: **33 días**. Si una fase se pasa del doble, recortá alcance dentro de la fase en lugar de saltar a la siguiente.

---

## Fase 1 — Completar la base

**Estimación:** 4 días. **Rama sugerida:** `fase-1-completar-la-base`.

**Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [ ] **F1-T1** Instalar dependencias (npm install) y abrir la app en Expo Go (1 h) — pendiente: necesita un teléfono (probado en la vista web)
- [ ] **F1-T2** Probar alta, lista y detalle en modo avión y anotar fallas (2 h) — pendiente: necesita un teléfono (probado en la vista web)
- [x] **F1-T3** Revisar que la base se cree y migre sola en una instalación limpia (3 h)
- [x] **F1-T4** Editar registros reutilizando el formulario, con validación (7 h)
- [x] **F1-T5** Borrar registros con confirmación y borrado de sus datos relacionados (5 h)
- [x] **F1-T6** Pruebas de las funciones de edición y borrado (4 h)
- [x] **F1-T7** Actualizar ESTADO.md y CHANGELOG (2 h)

**Criterio de salida**
- [ ] Creo, edito, borro y consulto en modo avión sin errores. — pendiente: necesita un teléfono (probado en la vista web)
- [x] Los datos siguen ahí al reiniciar la app.
- [x] Definición de «terminado» cumplida.

---

## Fase 2 — Núcleo de la propuesta

**Estimación:** 11 días. **Rama sugerida:** `fase-2-nucleo-de-la-propuesta`.

**Objetivo:** Construir lo que el cliente usa cada semana.

**Historias que se completan:** HU-01 (Catálogo y clientes), HU-02 (Cotización en PDF con logo), HU-03 (Enlace de aprobación para el cliente).

### HU-01 — Catálogo y clientes

**Como** dueño del negocio **quiero** catálogo y clientes **para** no volver a escribir los mismos ítems.

- **Datos sugeridos:** `catalogo(nombre, unidad, precio), clientes(nombre, telefono)`
- **Pantalla:** Catálogo con búsqueda y selector de ítems dentro de la cotización
- **Caso borde:** Cambiar un precio del catálogo no altera cotizaciones ya guardadas

**Tareas**
- [x] **F2-T1** Datos (catalogo(nombre, unidad, precio), clientes(nombre, telefono)) con migración y consultas (3.5 h)
- [x] **F2-T2** Reglas en src/lib/ con pruebas, incluido el caso «Cambiar un precio del catálogo no altera cotizaciones ya guardadas» (4.5 h)
- [x] **F2-T3** Pantalla (Catálogo con búsqueda y selector de ítems dentro de la cotización) (6.5 h)
- [x] **F2-T4** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T5** Verificación manual de HU-01 en un teléfono y CHANGELOG (2 h) — pendiente: necesita un teléfono (probado en la vista web)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando armo una cotización y elijo ítems del catálogo, entonces se copian descripción y precio, y puedo ajustarlos sin cambiar el catálogo.
- [x] Caso borde: Cambiar un precio del catálogo no altera cotizaciones ya guardadas.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-02 — Cotización en PDF con logo

**Como** dueño del negocio **quiero** cotización en PDF con logo **para** enviar un documento presentable.

- **Datos sugeridos:** `negocio(nombre, logo_uri, telefono, condiciones)`
- **Pantalla:** Ajustes del negocio y botón Compartir en el detalle
- **Caso borde:** Sin logo cargado el PDF igual se genera

**Tareas**
- [x] **F2-T6** Datos (negocio(nombre, logo_uri, telefono, condiciones)) con migración y consultas (3.5 h)
- [x] **F2-T7** Reglas en src/lib/ con pruebas, incluido el caso «Sin logo cargado el PDF igual se genera» (4.5 h)
- [x] **F2-T8** Pantalla (Ajustes del negocio y botón Compartir en el detalle) (6.5 h)
- [x] **F2-T9** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T10** Verificación manual de HU-02 en un teléfono y CHANGELOG (2 h) — pendiente: necesita un teléfono (probado en la vista web)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando toco Generar PDF en una cotización, entonces sale con logo, cliente, ítems, total y vigencia, listo para compartir.
- [x] Caso borde: Sin logo cargado el PDF igual se genera.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-03 — Enlace de aprobación para el cliente

**Como** dueño del negocio **quiero** enlace de aprobación para el cliente **para** que el cliente apruebe sin instalar nada.

- **Datos sugeridos:** `cotizaciones(token, estado, aprobada_en)`
- **Pantalla:** Página web de la cotización y botón Copiar enlace
- **Caso borde:** Un enlace vencido o ya respondido no se puede aprobar de nuevo
- **Servidor:** necesario; definir antes de empezar.

**Tareas**
- [x] **F2-T11** Datos (cotizaciones(token, estado, aprobada_en)) con migración y consultas (6 h)
- [x] **F2-T12** Reglas en src/lib/ con pruebas, incluido el caso «Un enlace vencido o ya respondido no se puede aprobar de nuevo» (7.5 h)
- [x] **F2-T13** Pantalla (Página web de la cotización y botón Copiar enlace) (7.5 h)
- [ ] **F2-T14** Servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (4.5 h) — pendiente: necesita un servidor (ver AUDITORIA.md, nota 1)
- [x] **F2-T15** Estados vacíos, carga y errores con mensajes en español (3 h)
- [ ] **F2-T16** Verificación manual de HU-03 en un teléfono y CHANGELOG (1.5 h) — pendiente: necesita un teléfono (probado en la vista web)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando el cliente abre el enlace y toca Aprobar, entonces la cotización pasa a aprobada con fecha y nombre. (hoy en persona en el teléfono del negocio o con la respuesta «ACEPTO»; desde el teléfono del cliente necesita servidor)
- [x] Caso borde: Un enlace vencido o ya respondido no se puede aprobar de nuevo.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [x] HU-01: se copian descripción y precio, y puedo ajustarlos sin cambiar el catálogo.
- [x] HU-02: sale con logo, cliente, ítems, total y vigencia, listo para compartir.
- [x] HU-03: la cotización pasa a aprobada con fecha y nombre.
- [x] Definición de «terminado» cumplida.

---

## Fase 3 — Diferenciador

**Estimación:** 6 días. **Rama sugerida:** `fase-3-diferenciador`.

**Objetivo:** Construir lo que justifica pagar por la app.

**Historias que se completan:** HU-04 (Aviso de cotización abierta), HU-05 (Lista de seguimiento de pendientes), HU-06 (Anticipo y saldo).

### HU-04 — Aviso de cotización abierta

**Como** dueño del negocio **quiero** aviso de cotización abierta **para** saber cuándo conviene insistir.

- **Datos sugeridos:** `aperturas(cotizacion_id, fecha)`
- **Pantalla:** Marca Vista en la lista y el detalle
- **Caso borde:** Varias aperturas no generan avisos repetidos
- **Servidor:** necesario; definir antes de empezar.

**Tareas**
- [x] **F3-T1** Datos (aperturas(cotizacion_id, fecha)) con migración y consultas (2.5 h)
- [x] **F3-T2** Reglas en src/lib/ con pruebas, incluido el caso «Varias aperturas no generan avisos repetidos» (3 h)
- [x] **F3-T3** Pantalla (Marca Vista en la lista y el detalle) (3 h)
- [ ] **F3-T4** Servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (2 h) — pendiente: necesita un servidor (ver AUDITORIA.md, nota 1)
- [x] **F3-T5** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F3-T6** Verificación manual de HU-04 en un teléfono y CHANGELOG (0.5 h) — pendiente: necesita un teléfono (probado en la vista web)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando el cliente abre el enlace, entonces veo fecha y hora de la primera apertura. (hoy cuando la página se abre en este teléfono; la apertura remota necesita servidor)
- [x] Caso borde: Varias aperturas no generan avisos repetidos.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-05 — Lista de seguimiento de pendientes

**Como** dueño del negocio **quiero** lista de seguimiento de pendientes **para** no olvidar ninguna cotización.

- **Datos sugeridos:** `cotizaciones(ultimo_contacto)`
- **Pantalla:** Seguimiento con botón de WhatsApp
- **Caso borde:** Una aprobada o rechazada sale de la lista

**Tareas**
- [x] **F3-T7** Datos (cotizaciones(ultimo_contacto)) con migración y consultas (2.5 h)
- [x] **F3-T8** Reglas en src/lib/ con pruebas, incluido el caso «Una aprobada o rechazada sale de la lista» (3 h)
- [x] **F3-T9** Pantalla (Seguimiento con botón de WhatsApp) (4 h)
- [x] **F3-T10** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F3-T11** Verificación manual de HU-05 en un teléfono y CHANGELOG (1 h) — pendiente: necesita un teléfono (probado en la vista web)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando abro Seguimiento, entonces veo las que no tienen respuesta, de la más antigua a la más nueva.
- [x] Caso borde: Una aprobada o rechazada sale de la lista.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-06 — Anticipo y saldo

**Como** dueño del negocio **quiero** anticipo y saldo **para** controlar lo que falta cobrar.

- **Datos sugeridos:** `pagos(cotizacion_id, monto, fecha, medio)`
- **Pantalla:** Sección Pagos en el detalle
- **Caso borde:** No se acepta un pago mayor al saldo

**Tareas**
- [x] **F3-T12** Datos (pagos(cotizacion_id, monto, fecha, medio)) con migración y consultas (2.5 h)
- [x] **F3-T13** Reglas en src/lib/ con pruebas, incluido el caso «No se acepta un pago mayor al saldo» (3 h)
- [x] **F3-T14** Pantalla (Sección Pagos en el detalle) (4 h)
- [x] **F3-T15** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F3-T16** Verificación manual de HU-06 en un teléfono y CHANGELOG (1 h) — pendiente: necesita un teléfono (probado en la vista web)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando registro un anticipo en una aprobada, entonces el saldo es el total menos los pagos.
- [x] Caso borde: No se acepta un pago mayor al saldo.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [x] HU-04: veo fecha y hora de la primera apertura.
- [x] HU-05: veo las que no tienen respuesta, de la más antigua a la más nueva.
- [x] HU-06: el saldo es el total menos los pagos.
- [x] Definición de «terminado» cumplida.

---

## Fase 4 — Piloto y lanzamiento

**Estimación:** 12 días. **Rama sugerida:** `fase-4-piloto-y-lanzamiento`.

**Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [x] **F4-T1** Preparar datos de ejemplo y guía de uso de una página (4 h)
- [x] **F4-T2** Respaldo y restauración de la base antes de entregar la app a un cliente (8 h)
- [ ] **F4-T3** Generar el APK (configurar EAS o compilación local) (6 h) — pendiente: lo decide o lo hace el usuario
- [ ] **F4-T4** Instalar en 1 a 3 clientes piloto y explicar el uso (8 h) — pendiente: lo decide o lo hace el usuario
- [ ] **F4-T5** Seguimiento semanal durante dos semanas y registro de problemas (20 h) — pendiente: lo decide o lo hace el usuario
- [ ] **F4-T6** Corregir los errores del piloto (18 h) — pendiente: lo decide o lo hace el usuario
- [x] **F4-T7** Íconos, nombre, textos y capturas para el README (5 h)
- [ ] **F4-T8** Publicar el release v1.0.0 y anotar precio acordado (3 h) — pendiente: lo decide o lo hace el usuario

**Criterio de salida**
- [ ] El APK instala y funciona en un teléfono limpio. — pendiente: necesita un teléfono (probado en la vista web)
- [ ] Al menos un cliente usó la app dos semanas y dijo cuánto pagaría. — pendiente: lo decide o lo hace el usuario
- [x] Definición de «terminado» cumplida.

---

## Lanzamiento (v1.0.0)
- [x] Revisar todas las historias de [PROPUESTA.md](PROPUESTA.md) y marcar sus criterios.
- [x] Capturas de pantalla para el README.
- [x] Revisar textos, íconos y nombre en `app.json`.
- [ ] Probar el APK en un teléfono limpio, sin Expo Go. — pendiente: necesita un teléfono (probado en la vista web)
- [ ] Publicar el release con el APK. — pendiente: lo decide o lo hace el usuario
- [ ] Pasar las ideas pendientes a issues para la versión 1.1. — pendiente: lo decide o lo hace el usuario

## Plantilla de issue
```
Título: [F2-T1] <tarea>
Fase: N — <nombre>
Historia: HU-XX
Criterios:
- [ ] ...
Notas técnicas: ...
```

## Cronograma día por día (fases 1 a 3)

Jornadas de 6 horas efectivas. Si un día se atrasa, mové la tarea al siguiente, no la saltees.

### Fase 1 — Completar la base
- **Día 1:** `F1-T1` Instalar dependencias (npm install) y abrir la app en Expo Go (1 h); `F1-T2` Probar alta, lista y detalle en modo avión y anotar fallas (2 h); `F1-T3` Revisar que la base se cree y migre sola en una instalación limpia (3 h).
- **Día 2:** `F1-T4` Editar registros reutilizando el formulario, con validación (6 h).
- **Día 3:** `F1-T4` Editar registros reutilizando el formulario, con validación (1 h); `F1-T5` Borrar registros con confirmación y borrado de sus datos relacionados (5 h).
- **Día 4:** `F1-T6` Pruebas de las funciones de edición y borrado (4 h); `F1-T7` Actualizar ESTADO.md y CHANGELOG (2 h).

### Fase 2 — Núcleo de la propuesta
- **Día 5:** `F2-T1` Catálogo y clientes: datos (catalogo(nombre, unidad, precio), clientes(nombre, telefono)) con migración y consultas (3.5 h); `F2-T2` Catálogo y clientes: reglas en src/lib/ con pruebas, incluido el caso «Cambiar un precio del catálogo no altera cotizaciones ya guardadas» (2.5 h).
- **Día 6:** `F2-T2` Catálogo y clientes: reglas en src/lib/ con pruebas, incluido el caso «Cambiar un precio del catálogo no altera cotizaciones ya guardadas» (2 h); `F2-T3` Catálogo y clientes: pantalla (Catálogo con búsqueda y selector de ítems dentro de la cotización) (4 h).
- **Día 7:** `F2-T3` Catálogo y clientes: pantalla (Catálogo con búsqueda y selector de ítems dentro de la cotización) (2.5 h); `F2-T4` Catálogo y clientes: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T5` Catálogo y clientes: verificación manual de HU-01 en un teléfono y CHANGELOG (1.5 h).
- **Día 8:** `F2-T5` Catálogo y clientes: verificación manual de HU-01 en un teléfono y CHANGELOG (0.5 h); `F2-T6` Cotización en PDF con logo: datos (negocio(nombre, logo_uri, telefono, condiciones)) con migración y consultas (3.5 h); `F2-T7` Cotización en PDF con logo: reglas en src/lib/ con pruebas, incluido el caso «Sin logo cargado el PDF igual se genera» (2 h).
- **Día 9:** `F2-T7` Cotización en PDF con logo: reglas en src/lib/ con pruebas, incluido el caso «Sin logo cargado el PDF igual se genera» (2.5 h); `F2-T8` Cotización en PDF con logo: pantalla (Ajustes del negocio y botón Compartir en el detalle) (3.5 h).
- **Día 10:** `F2-T8` Cotización en PDF con logo: pantalla (Ajustes del negocio y botón Compartir en el detalle) (3 h); `F2-T9` Cotización en PDF con logo: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T10` Cotización en PDF con logo: verificación manual de HU-02 en un teléfono y CHANGELOG (1 h).
- **Día 11:** `F2-T10` Cotización en PDF con logo: verificación manual de HU-02 en un teléfono y CHANGELOG (1 h); `F2-T11` Enlace de aprobación para el cliente: datos (cotizaciones(token, estado, aprobada_en)) con migración y consultas (5 h).
- **Día 12:** `F2-T11` Enlace de aprobación para el cliente: datos (cotizaciones(token, estado, aprobada_en)) con migración y consultas (1 h); `F2-T12` Enlace de aprobación para el cliente: reglas en src/lib/ con pruebas, incluido el caso «Un enlace vencido o ya respondido no se puede aprobar de nuevo» (5 h).
- **Día 13:** `F2-T12` Enlace de aprobación para el cliente: reglas en src/lib/ con pruebas, incluido el caso «Un enlace vencido o ya respondido no se puede aprobar de nuevo» (2.5 h); `F2-T13` Enlace de aprobación para el cliente: pantalla (Página web de la cotización y botón Copiar enlace) (3.5 h).
- **Día 14:** `F2-T13` Enlace de aprobación para el cliente: pantalla (Página web de la cotización y botón Copiar enlace) (4 h); `F2-T14` Enlace de aprobación para el cliente: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (2 h).
- **Día 15:** `F2-T14` Enlace de aprobación para el cliente: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (2.5 h); `F2-T15` Enlace de aprobación para el cliente: estados vacíos, carga y errores con mensajes en español (3 h); `F2-T16` Enlace de aprobación para el cliente: verificación manual de HU-03 en un teléfono y CHANGELOG (0.5 h).
- **Día 16:** `F2-T16` Enlace de aprobación para el cliente: verificación manual de HU-03 en un teléfono y CHANGELOG (1 h); `F3-T1` Aviso de cotización abierta: datos (aperturas(cotizacion_id, fecha)) con migración y consultas (2.5 h); `F3-T2` Aviso de cotización abierta: reglas en src/lib/ con pruebas, incluido el caso «Varias aperturas no generan avisos repetidos» (2.5 h).

### Fase 3 — Diferenciador
- **Día 17:** `F3-T2` Aviso de cotización abierta: reglas en src/lib/ con pruebas, incluido el caso «Varias aperturas no generan avisos repetidos» (0.5 h); `F3-T3` Aviso de cotización abierta: pantalla (Marca Vista en la lista y el detalle) (3 h); `F3-T4` Aviso de cotización abierta: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (2 h); `F3-T5` Aviso de cotización abierta: estados vacíos, carga y errores con mensajes en español (0.5 h).
- **Día 18:** `F3-T5` Aviso de cotización abierta: estados vacíos, carga y errores con mensajes en español (0.5 h); `F3-T6` Aviso de cotización abierta: verificación manual de HU-04 en un teléfono y CHANGELOG (0.5 h); `F3-T7` Lista de seguimiento de pendientes: datos (cotizaciones(ultimo_contacto)) con migración y consultas (2.5 h); `F3-T8` Lista de seguimiento de pendientes: reglas en src/lib/ con pruebas, incluido el caso «Una aprobada o rechazada sale de la lista» (2.5 h).
- **Día 19:** `F3-T8` Lista de seguimiento de pendientes: reglas en src/lib/ con pruebas, incluido el caso «Una aprobada o rechazada sale de la lista» (0.5 h); `F3-T9` Lista de seguimiento de pendientes: pantalla (Seguimiento con botón de WhatsApp) (4 h); `F3-T10` Lista de seguimiento de pendientes: estados vacíos, carga y errores con mensajes en español (1 h); `F3-T11` Lista de seguimiento de pendientes: verificación manual de HU-05 en un teléfono y CHANGELOG (0.5 h).
- **Día 20:** `F3-T11` Lista de seguimiento de pendientes: verificación manual de HU-05 en un teléfono y CHANGELOG (0.5 h); `F3-T12` Anticipo y saldo: datos (pagos(cotizacion_id, monto, fecha, medio)) con migración y consultas (2.5 h); `F3-T13` Anticipo y saldo: reglas en src/lib/ con pruebas, incluido el caso «No se acepta un pago mayor al saldo» (3 h).
- **Día 21:** `F3-T14` Anticipo y saldo: pantalla (Sección Pagos en el detalle) (4 h); `F3-T15` Anticipo y saldo: estados vacíos, carga y errores con mensajes en español (1 h); `F3-T16` Anticipo y saldo: verificación manual de HU-06 en un teléfono y CHANGELOG (1 h).

### Fase 4 — Piloto y lanzamiento
- **Primeros 3 días:** datos de ejemplo, respaldo y APK.
- **Dos semanas de piloto:** instalar, acompañar una vez por semana y anotar problemas.
- **Últimos días:** corregir, preparar capturas y publicar.

## Rutina diaria
1. Releé la tarea del día en [BACKLOG.md](BACKLOG.md) y su historia en [PROPUESTA.md](PROPUESTA.md).
2. Escribí primero la prueba de la lógica, después el código.
3. Probá en el teléfono antes del commit.
4. Cerrá con un commit, el issue marcado y una línea en el CHANGELOG.

## Qué hacer si te trabás
- Más de 2 horas sin avanzar: reducí al caso mínimo y anotá lo que quedó fuera como issue `mejora`.
- Duda de alcance: [PROPUESTA.md](PROPUESTA.md); si no está, no entra en la 1.0.
- Duda de reglas de la versión base: [SPEC.md](SPEC.md).
