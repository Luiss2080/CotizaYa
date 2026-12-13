# Roadmap de CotizaYa

> Cotizaciones que el cliente aprueba desde un enlace, con seguimiento hasta el cobro.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Resumen
- **Objetivo:** Cotizaciones que el cliente aprueba desde un enlace, con seguimiento hasta el cobro.
- **Usuario:** Carpinteros, imprentas e instaladores.
- **Duración estimada:** 33 días (47 tareas, ~198 horas).
- **Servidor:** necesario para Enlace de aprobación para el cliente, Aviso de cotización abierta.

## Línea de tiempo

| Fase | Nombre | Objetivo | Días | Semana acumulada |
|---|---|---|---|---|
| 1 | Completar la base | Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga. | 4 | 1 |
| 2 | Núcleo de la propuesta | Construir lo que el cliente usa cada semana. | 11 | 3 |
| 3 | Diferenciador | Construir lo que justifica pagar por la app. | 6 | 5 |
| 4 | Piloto y lanzamiento | Validar con clientes reales y publicar la versión 1.0.0. | 12 | 7 |

## Hitos

### Hito 1 — Completar la base
**Demo:** Corrijo un registro mal cargado y lo veo actualizado al reabrir la app.

### Hito 2 — Núcleo de la propuesta
**Demo:** Cuando armo una cotización y elijo ítems del catálogo, se copian descripción y precio, y puedo ajustarlos sin cambiar el catálogo; cuando toco Generar PDF en una cotización, sale con logo, cliente, ítems, total y vigencia, listo para compartir; cuando el cliente abre el enlace y toca Aprobar, la cotización pasa a aprobada con fecha y nombre.

### Hito 3 — Diferenciador
**Demo:** Cuando el cliente abre el enlace, veo fecha y hora de la primera apertura; cuando abro Seguimiento, veo las que no tienen respuesta, de la más antigua a la más nueva; cuando registro un anticipo en una aprobada, el saldo es el total menos los pagos.

### Hito 4 — Piloto y lanzamiento
**Demo:** Un cliente real la usa en su trabajo sin ayuda.

## Detalle por fase

### Fase 1 — Completar la base
- **Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.
- **Historias:** ninguna.
- **Depende de:** la base programada.
- **Duración:** 4 días, 24 horas.
- **Entregables:**
  - Instalar dependencias (npm install) y abrir la app en Expo Go
  - Probar alta, lista y detalle en modo avión y anotar fallas
  - Revisar que la base se cree y migre sola en una instalación limpia
  - Editar registros reutilizando el formulario, con validación
  - Borrar registros con confirmación y borrado de sus datos relacionados
  - Pruebas de las funciones de edición y borrado
  - Actualizar ESTADO.md y CHANGELOG
- **Criterio de salida:**
  - Creo, edito, borro y consulto en modo avión sin errores.
  - Los datos siguen ahí al reiniciar la app.

### Fase 2 — Núcleo de la propuesta
- **Objetivo:** Construir lo que el cliente usa cada semana.
- **Historias:** HU-01 Catálogo y clientes; HU-02 Cotización en PDF con logo; HU-03 Enlace de aprobación para el cliente.
- **Depende de:** fase 1.
- **Duración:** 11 días, 67 horas.
- **Entregables:**
  - Catálogo y clientes: Catálogo con búsqueda y selector de ítems dentro de la cotización
  - Cotización en PDF con logo: Ajustes del negocio y botón Compartir en el detalle
  - Enlace de aprobación para el cliente: Página web de la cotización y botón Copiar enlace
- **Criterio de salida:**
  - HU-01: se copian descripción y precio, y puedo ajustarlos sin cambiar el catálogo.
  - HU-02: sale con logo, cliente, ítems, total y vigencia, listo para compartir.
  - HU-03: la cotización pasa a aprobada con fecha y nombre.

### Fase 3 — Diferenciador
- **Objetivo:** Construir lo que justifica pagar por la app.
- **Historias:** HU-04 Aviso de cotización abierta; HU-05 Lista de seguimiento de pendientes; HU-06 Anticipo y saldo.
- **Depende de:** fase 2.
- **Duración:** 6 días, 35 horas.
- **Entregables:**
  - Aviso de cotización abierta: Marca Vista en la lista y el detalle
  - Lista de seguimiento de pendientes: Seguimiento con botón de WhatsApp
  - Anticipo y saldo: Sección Pagos en el detalle
- **Criterio de salida:**
  - HU-04: veo fecha y hora de la primera apertura.
  - HU-05: veo las que no tienen respuesta, de la más antigua a la más nueva.
  - HU-06: el saldo es el total menos los pagos.

### Fase 4 — Piloto y lanzamiento
- **Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.
- **Historias:** ninguna.
- **Depende de:** fase 3.
- **Duración:** 12 días, 72 horas.
- **Entregables:**
  - Preparar datos de ejemplo y guía de uso de una página
  - Respaldo y restauración de la base antes de entregar la app a un cliente
  - Generar el APK (configurar EAS o compilación local)
  - Instalar en 1 a 3 clientes piloto y explicar el uso
  - Seguimiento semanal durante dos semanas y registro de problemas
  - Corregir los errores del piloto
  - Íconos, nombre, textos y capturas para el README
  - Publicar el release v1.0.0 y anotar precio acordado
- **Criterio de salida:**
  - El APK instala y funciona en un teléfono limpio.
  - Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.

## Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| El servidor agrega costo y mantenimiento | Validar la app sin conexión primero y elegir un plan gratuito para el piloto |
| Un enlace compartido expone datos | Tokens largos, con vencimiento y sin datos de terceros |

## Después de la 1.0
- Versión iOS y publicación en tiendas.
- Sincronización y respaldo en la nube.
- Varios usuarios con permisos.
- Lo que pidan los clientes del piloto y no haya entrado.
