# Especificación de la propuesta — CotizaYa

> Documento vivo. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## 1. Resumen
**Propuesta de valor:** Cotizaciones que el cliente aprueba desde un enlace, con seguimiento hasta el cobro.

**Cliente objetivo:** Carpinteros, imprentas e instaladores. **Usuario principal:** dueño del negocio.

**Problema (por validar):** hoy no pueden no volver a escribir los mismos ítems; ni enviar un documento presentable; ni que el cliente apruebe sin instalar nada, o lo hacen a mano.

## 2. Alcance
### Incluido
- Catálogo y clientes
- Cotización en PDF con logo
- Enlace de aprobación para el cliente (requiere servidor)
- Aviso de cotización abierta (requiere servidor)
- Lista de seguimiento de pendientes
- Anticipo y saldo

### Fuera de la 1.0
- Facturación fiscal.
- Cobros dentro de la app.
- Publicación en App Store.

## 3. Reglas de negocio
- **RP-01** Cambiar un precio del catálogo no altera cotizaciones ya guardadas.
- **RP-02** Sin logo cargado el PDF igual se genera.
- **RP-03** Un enlace vencido o ya respondido no se puede aprobar de nuevo.
- **RP-04** Varias aperturas no generan avisos repetidos.
- **RP-05** Una aprobada o rechazada sale de la lista.
- **RP-06** No se acepta un pago mayor al saldo.

## 4. Historias de usuario y criterios de aceptación

### HU-01 — Catálogo y clientes
**Como** dueño del negocio **quiero** catálogo y clientes **para** no volver a escribir los mismos ítems.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando armo una cotización y elijo ítems del catálogo, entonces se copian descripción y precio, y puedo ajustarlos sin cambiar el catálogo.
- [x] Caso borde: Cambiar un precio del catálogo no altera cotizaciones ya guardadas.

### HU-02 — Cotización en PDF con logo
**Como** dueño del negocio **quiero** cotización en PDF con logo **para** enviar un documento presentable.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando toco Generar PDF en una cotización, entonces sale con logo, cliente, ítems, total y vigencia, listo para compartir.
- [x] Caso borde: Sin logo cargado el PDF igual se genera.

### HU-03 — Enlace de aprobación para el cliente
**Como** dueño del negocio **quiero** enlace de aprobación para el cliente **para** que el cliente apruebe sin instalar nada.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 5 días.

- [x] Dado que uso la app, cuando el cliente abre el enlace y toca Aprobar, entonces la cotización pasa a aprobada con fecha y nombre. (hoy en persona en el teléfono del negocio o con la respuesta «ACEPTO»; desde el teléfono del cliente necesita servidor)
- [x] Caso borde: Un enlace vencido o ya respondido no se puede aprobar de nuevo.

### HU-04 — Aviso de cotización abierta
**Como** dueño del negocio **quiero** aviso de cotización abierta **para** saber cuándo conviene insistir.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando el cliente abre el enlace, entonces veo fecha y hora de la primera apertura. (hoy cuando la página se abre en este teléfono; la apertura remota necesita servidor)
- [x] Caso borde: Varias aperturas no generan avisos repetidos.

### HU-05 — Lista de seguimiento de pendientes
**Como** dueño del negocio **quiero** lista de seguimiento de pendientes **para** no olvidar ninguna cotización.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando abro Seguimiento, entonces veo las que no tienen respuesta, de la más antigua a la más nueva.
- [x] Caso borde: Una aprobada o rechazada sale de la lista.

### HU-06 — Anticipo y saldo
**Como** dueño del negocio **quiero** anticipo y saldo **para** controlar lo que falta cobrar.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando registro un anticipo en una aprobada, entonces el saldo es el total menos los pagos.
- [x] Caso borde: No se acepta un pago mayor al saldo.

## 5. Pantallas
| Historia | Pantalla |
|---|---|
| HU-01 | Catálogo con búsqueda y selector de ítems dentro de la cotización |
| HU-02 | Ajustes del negocio y botón Compartir en el detalle |
| HU-03 | Página web de la cotización y botón Copiar enlace |
| HU-04 | Marca Vista en la lista y el detalle |
| HU-05 | Seguimiento con botón de WhatsApp |
| HU-06 | Sección Pagos en el detalle |

## 6. Datos sugeridos
Se agregan como migraciones nuevas sobre `src/db/schema.ts`; revisá las tablas existentes antes de crear otra con el mismo nombre.

| Historia | Tablas y campos |
|---|---|
| HU-01 | `catalogo(nombre, unidad, precio), clientes(nombre, telefono)` |
| HU-02 | `negocio(nombre, logo_uri, telefono, condiciones)` |
| HU-03 | `cotizaciones(token, estado, aprobada_en)` |
| HU-04 | `aperturas(cotizacion_id, fecha)` |
| HU-05 | `cotizaciones(ultimo_contacto)` |
| HU-06 | `pagos(cotizacion_id, monto, fecha, medio)` |

## 7. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español y montos en bolivianos.
- Acciones destructivas con confirmación.
- Listas fluidas con al menos 1.000 registros.

## 8. Servidor
- Enlace de aprobación para el cliente: la cotización pasa a aprobada con fecha y nombre.
- Aviso de cotización abierta: veo fecha y hora de la primera apertura.

Todavía no está elegido; anotá aquí la decisión antes de la fase que lo use.

**Decisión (24/12/2026):** la 1.0 funciona sin servidor. La aprobación se hace en el teléfono del negocio (página
`aprobar/<token>` con nombre y firma) o con la respuesta «ACEPTO» por WhatsApp; las aperturas se registran cuando la
página se abre en ese teléfono. Publicar la página para el teléfono del cliente requiere elegir un hosting (ver
[AUDITORIA.md](AUDITORIA.md), nota 1).

## 9. Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## 10. Riesgos
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| El servidor agrega costo y mantenimiento | Validar la app sin conexión primero y elegir un plan gratuito para el piloto |
| Un enlace compartido expone datos | Tokens largos, con vencimiento y sin datos de terceros |

## 11. Criterios para lanzar
- [x] Todas las historias aceptadas.
- [x] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar. — pendiente: lo decide o lo hace el usuario
