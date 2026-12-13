# Pantallas — CotizaYa

## Mapa de navegación
```
app/index.tsx  (Lista principal)
├── app/nuevo.tsx  (Alta)
├── app/detalle/[id].tsx  (Detalle)
├── app/catalogo-y-clientes.tsx  (HU-01, propuesta)
├── app/cotizacion-en-pdf-logo.tsx  (HU-02, propuesta)
├── app/enlace-aprobacion-cliente.tsx  (HU-03, propuesta)
├── app/aviso-cotizacion-abierta.tsx  (HU-04, propuesta)
├── app/lista-seguimiento-pendientes.tsx  (HU-05, propuesta)
└── app/anticipo-y-saldo.tsx  (HU-06, propuesta)
```
Las rutas marcadas como propuesta son sugeridas; algunas pueden quedar como sección del detalle.

## Elementos comunes
- Encabezado con título y botón volver.
- Botón principal abajo, visible con el teclado cerrado.
- Estado **cargando**, estado **vacío** con la acción para empezar y estado **error** con «Reintentar».
- Confirmación antes de borrar o anular.

## Pantallas ya programadas

### Lista principal — `app/index.tsx`
- **Objetivo:** Ver registros y abrir uno.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Alta — `app/nuevo.tsx`
- **Objetivo:** Cargar un registro nuevo con validación.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Detalle — `app/detalle/[id].tsx`
- **Objetivo:** Ver el registro, sus movimientos y el total.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

## Pantallas de la propuesta

### HU-01 Catálogo y clientes — `app/catalogo-y-clientes.tsx`

**Qué muestra:** Catálogo con búsqueda y selector de ítems dentro de la cotización.

**Objetivo:** no volver a escribir los mismos ítems.

```
┌──────────────────────────────┐
│ ← Catálogo y clientes        │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** armo una cotización y elijo ítems del catálogo → se copian descripción y precio, y puedo ajustarlos sin cambiar el catálogo.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Cambiar un precio del catálogo no altera cotizaciones ya guardadas.» |

### HU-02 Cotización en PDF con logo — `app/cotizacion-en-pdf-logo.tsx`

**Qué muestra:** Ajustes del negocio y botón Compartir en el detalle.

**Objetivo:** enviar un documento presentable.

```
┌──────────────────────────────┐
│ ← Cotización en PDF con logo │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** toco Generar PDF en una cotización → sale con logo, cliente, ítems, total y vigencia, listo para compartir.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Sin logo cargado el PDF igual se genera.» |

### HU-03 Enlace de aprobación para el cliente — `app/enlace-aprobacion-cliente.tsx`

**Qué muestra:** Página web de la cotización y botón Copiar enlace.

**Objetivo:** que el cliente apruebe sin instalar nada.

```
┌──────────────────────────────┐
│ ← Enlace de aprobación para  │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** el cliente abre el enlace y toca Aprobar → la cotización pasa a aprobada con fecha y nombre.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un enlace vencido o ya respondido no se puede aprobar de nuevo.» |
| Sin conexión | «Sin conexión. Se enviará cuando vuelva internet.» |

### HU-04 Aviso de cotización abierta — `app/aviso-cotizacion-abierta.tsx`

**Qué muestra:** Marca Vista en la lista y el detalle.

**Objetivo:** saber cuándo conviene insistir.

```
┌──────────────────────────────┐
│ ← Aviso de cotización abiert │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** el cliente abre el enlace → veo fecha y hora de la primera apertura.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Varias aperturas no generan avisos repetidos.» |
| Sin conexión | «Sin conexión. Se enviará cuando vuelva internet.» |

### HU-05 Lista de seguimiento de pendientes — `app/lista-seguimiento-pendientes.tsx`

**Qué muestra:** Seguimiento con botón de WhatsApp.

**Objetivo:** no olvidar ninguna cotización.

```
┌──────────────────────────────┐
│ ← Lista de seguimiento de pe │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** abro Seguimiento → veo las que no tienen respuesta, de la más antigua a la más nueva.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Una aprobada o rechazada sale de la lista.» |

### HU-06 Anticipo y saldo — `app/anticipo-y-saldo.tsx`

**Qué muestra:** Sección Pagos en el detalle.

**Objetivo:** controlar lo que falta cobrar.

```
┌──────────────────────────────┐
│ ← Anticipo y saldo           │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** registro un anticipo en una aprobada → el saldo es el total menos los pagos.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «No se acepta un pago mayor al saldo.» |

