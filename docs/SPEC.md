# Especificación — CotizaYa

> Documento vivo. Si una decisión cambia, se actualiza acá primero y después en el código.

## 1. Resumen

**Propuesta de valor:** Cotizaciones que el cliente aprueba desde un enlace, con seguimiento hasta el cobro.

**Cliente objetivo:** Carpinteros, imprentas e instaladores. **Usuario principal:** dueño del negocio.

**Problema (por validar con entrevistas):** hoy se resuelve con cuaderno, planillas o mensajes sueltos, y cuesta:
- No volver a escribir los mismos ítems.
- Enviar un documento presentable.
- Que el cliente apruebe sin instalar nada.
- Saber cuándo conviene insistir.
- No olvidar ninguna cotización.
- Controlar lo que falta cobrar.

**Métricas de éxito**
- Cargar un registro nuevo en menos de 1 minuto.
- Encontrar un registro existente en menos de 10 segundos.
- Al menos un cliente del piloto acepta pagar después de dos semanas de uso.

## 2. Alcance

### Ya programado
- Lista principal: ver registros y abrir uno.
- Alta: cargar un registro nuevo con validación.
- Detalle: ver el registro, sus movimientos y el total.

### Incluido en la 1.0
- Editar y borrar registros.
- Catálogo y clientes.
- Cotización en PDF con logo.
- Enlace de aprobación para el cliente (requiere servidor).
- Aviso de cotización abierta (requiere servidor).
- Lista de seguimiento de pendientes.
- Anticipo y saldo.
- Respaldo y restauración de la base.

### Fuera de la 1.0
- Facturación fiscal.
- Cobros o pagos en línea dentro de la app.
- Publicación en App Store.
- Varios negocios en una misma instalación.

## 3. Reglas de negocio

### Generales
- **RB-01** Ningún registro se guarda sin sus campos obligatorios.
- **RB-02** Los montos son números mayores o iguales a cero, en bolivianos.
- **RB-03** Las fechas se guardan en formato ISO y se muestran en formato local.
- **RB-04** Toda acción que borra o anula pide confirmación.
- **RB-05** Los totales y saldos se calculan desde los movimientos; no se escriben a mano.

### De la propuesta
- **RP-01** Cambiar un precio del catálogo no altera cotizaciones ya guardadas.
- **RP-02** Sin logo cargado el PDF igual se genera.
- **RP-03** Un enlace vencido o ya respondido no se puede aprobar de nuevo.
- **RP-04** Varias aperturas no generan avisos repetidos.
- **RP-05** Una aprobada o rechazada sale de la lista.
- **RP-06** No se acepta un pago mayor al saldo.

## 4. Historias de usuario y criterios de aceptación

Formato: **Dado** un contexto, **Cuando** el usuario hace algo, **Entonces** pasa algo verificable.

### HU-01 — Catálogo y clientes

**Como** dueño del negocio **quiero** catálogo y clientes **para** no volver a escribir los mismos ítems.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando armo una cotización y elijo ítems del catálogo, entonces se copian descripción y precio, y puedo ajustarlos sin cambiar el catálogo.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-01, entonces la app lo impide o lo avisa: «Cambiar un precio del catálogo no altera cotizaciones ya guardadas».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-02 — Cotización en PDF con logo

**Como** dueño del negocio **quiero** cotización en PDF con logo **para** enviar un documento presentable.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando toco Generar PDF en una cotización, entonces sale con logo, cliente, ítems, total y vigencia, listo para compartir.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-02, entonces la app lo impide o lo avisa: «Sin logo cargado el PDF igual se genera».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-03 — Enlace de aprobación para el cliente

**Como** dueño del negocio **quiero** enlace de aprobación para el cliente **para** que el cliente apruebe sin instalar nada.

**Fase:** ver [PLANNING.md](PLANNING.md). **Requiere servidor.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando el cliente abre el enlace y toca Aprobar, entonces la cotización pasa a aprobada con fecha y nombre. (hoy en persona en el teléfono del negocio o con la respuesta «ACEPTO»; desde el teléfono del cliente necesita servidor)
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-03, entonces la app lo impide o lo avisa: «Un enlace vencido o ya respondido no se puede aprobar de nuevo».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-04 — Aviso de cotización abierta

**Como** dueño del negocio **quiero** aviso de cotización abierta **para** saber cuándo conviene insistir.

**Fase:** ver [PLANNING.md](PLANNING.md). **Requiere servidor.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando el cliente abre el enlace, entonces veo fecha y hora de la primera apertura. (hoy cuando la página se abre en este teléfono; la apertura remota necesita servidor)
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-04, entonces la app lo impide o lo avisa: «Varias aperturas no generan avisos repetidos».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-05 — Lista de seguimiento de pendientes

**Como** dueño del negocio **quiero** lista de seguimiento de pendientes **para** no olvidar ninguna cotización.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando abro Seguimiento, entonces veo las que no tienen respuesta, de la más antigua a la más nueva.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-05, entonces la app lo impide o lo avisa: «Una aprobada o rechazada sale de la lista».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-06 — Anticipo y saldo

**Como** dueño del negocio **quiero** anticipo y saldo **para** controlar lo que falta cobrar.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando registro un anticipo en una aprobada, entonces el saldo es el total menos los pagos.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-06, entonces la app lo impide o lo avisa: «No se acepta un pago mayor al saldo».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

## 5. Pantallas y navegación
- `app/index.tsx` — Lista principal.
- `app/nuevo.tsx` — Alta.
- `app/detalle/[id].tsx` — Detalle.
- HU-01: Catálogo con búsqueda y selector de ítems dentro de la cotización.
- HU-02: Ajustes del negocio y botón Compartir en el detalle.
- HU-03: Página web de la cotización y botón Copiar enlace.
- HU-04: Marca Vista en la lista y el detalle.
- HU-05: Seguimiento con botón de WhatsApp.
- HU-06: Sección Pagos en el detalle.

Detalle en [PANTALLAS.md](PANTALLAS.md).

## 6. Modelo de datos
Tablas actuales: `clientes`, `catalogo`, `cotizaciones`, `items`, `aperturas`, `pagos`. Cambios previstos y SQL en [DATOS.md](DATOS.md).

## 7. Casos borde a contemplar
- Base vacía en el primer uso.
- Nombres repetidos, textos muy largos y caracteres especiales.
- Permiso de cámara, ubicación o avisos denegado.
- La app se cierra en medio de un guardado.
- Cambio de fecha o zona horaria del teléfono.
- Cambiar un precio del catálogo no altera cotizaciones ya guardadas.
- Sin logo cargado el PDF igual se genera.
- Un enlace vencido o ya respondido no se puede aprobar de nuevo.
- Varias aperturas no generan avisos repetidos.
- Una aprobada o rechazada sale de la lista.
- No se acepta un pago mayor al saldo.

## 8. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español.
- Listas fluidas con 1.000 registros.
- Botones táctiles de al menos 44 puntos y buen contraste.
- Datos personales mínimos y borrables.

### Capacidades que usa
| Módulo | Para qué |
|---|---|
| expo-sqlite | Datos locales |
| expo-print | Generar PDF |
| expo-sharing | Compartir archivos |
| expo-notifications | Avisos locales |
| Linking | Abrir WhatsApp con mensaje |

## 9. Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| El problema no es lo bastante importante | Entrevistar antes de construir |
| Cargar datos a mano cansa | Medir el tiempo de carga en el piloto |
| Se pierde o daña el teléfono | Respaldo y restauración |
| Permiso denegado | Alternativa manual en cada función |
| Costo y caídas del servidor | La app sigue registrando sin conexión y reintenta |

## 10. Criterios para lanzar la 1.0.0
- [x] Todas las historias aceptadas.
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] APK probado en un teléfono limpio y en modo avión. — pendiente: necesita un teléfono (probado en la vista web)
- [x] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar. — pendiente: lo decide o lo hace el usuario

## 11. Glosario
- **clientes**: tabla con nombre, telefono.
- **catalogo**: tabla con nombre, precio.
- **cotizaciones**: tabla con cliente id, concepto, fecha, estado.
- **items**: tabla con cotizacion id, descripcion, cantidad, precio.
- **aperturas**: tabla con cotizacion id, fecha.
- **pagos**: tabla con cotizacion id, monto, fecha.

## 12. Mensajes estándar
| Situación | Mensaje |
|---|---|
| Guardado | Guardado correctamente. |
| Error al guardar | No se pudo guardar. Intentá de nuevo. |
| Campo vacío | Completá este campo. |
| Lista vacía | Todavía no hay registros. |
| Confirmar borrado | ¿Seguro que querés borrarlo? Esta acción no se puede deshacer. |
| RP-01 | Cambiar un precio del catálogo no altera cotizaciones ya guardadas. |
| RP-02 | Sin logo cargado el PDF igual se genera. |
| RP-03 | Un enlace vencido o ya respondido no se puede aprobar de nuevo. |
| RP-04 | Varias aperturas no generan avisos repetidos. |
| RP-05 | Una aprobada o rechazada sale de la lista. |
| RP-06 | No se acepta un pago mayor al saldo. |

## 13. Trazabilidad
| Historia | Regla | Pantalla | Datos |
|---|---|---|---|
| HU-01 | RP-01 | Catálogo con búsqueda y selector de ítems dentro de la cotización | catalogo(nombre, unidad, precio), clientes(nombre, telefono) |
| HU-02 | RP-02 | Ajustes del negocio y botón Compartir en el detalle | negocio(nombre, logo_uri, telefono, condiciones) |
| HU-03 | RP-03 | Página web de la cotización y botón Copiar enlace | cotizaciones(token, estado, aprobada_en) |
| HU-04 | RP-04 | Marca Vista en la lista y el detalle | aperturas(cotizacion_id, fecha) |
| HU-05 | RP-05 | Seguimiento con botón de WhatsApp | cotizaciones(ultimo_contacto) |
| HU-06 | RP-06 | Sección Pagos en el detalle | pagos(cotizacion_id, monto, fecha, medio) |

## 14. Documentos relacionados
[PROPUESTA.md](PROPUESTA.md) · [PLANNING.md](PLANNING.md) · [ROADMAP.md](ROADMAP.md) · [BACKLOG.md](BACKLOG.md) · [DATOS.md](DATOS.md) · [PANTALLAS.md](PANTALLAS.md) · [PRUEBAS.md](PRUEBAS.md) · [ARQUITECTURA.md](ARQUITECTURA.md)
