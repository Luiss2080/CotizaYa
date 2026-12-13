# Backlog de issues — CotizaYa

> Lista para pasar a GitHub Issues. Se crea de una vez con [crear-issues.sh](crear-issues.sh).

## 1. Milestones

| Milestone | Días | Tareas | Horas |
|---|---|---|---|
| Fase 1 — Completar la base | 4 | 7 | 24 |
| Fase 2 — Núcleo de la propuesta | 11 | 16 | 67 |
| Fase 3 — Diferenciador | 6 | 16 | 35 |
| Fase 4 — Piloto y lanzamiento | 12 | 8 | 72 |

Total: **47 tareas**, ~198 horas.

## 2. Etiquetas

| Etiqueta | Uso |
|---|---|
| ui | Pantallas y componentes |
| datos | Tablas, consultas y migraciones |
| lógica | Reglas y cálculos |
| pruebas | Pruebas automáticas y manuales |
| integración | Servidor, cámara, PDF, compartir |
| tarea | Otras tareas |
| bug | Errores |
| mejora | Ideas para 1.1 |

## 3. Issues

### Fase 1 — Completar la base

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F1-T1` | Instalar dependencias (npm install) y abrir la app en Expo Go | — | tarea | Alta | 1 |
| `F1-T2` | Probar alta, lista y detalle en modo avión y anotar fallas | — | pruebas | Alta | 2 |
| `F1-T3` | Revisar que la base se cree y migre sola en una instalación limpia | — | datos | Alta | 3 |
| `F1-T4` | Editar registros reutilizando el formulario, con validación | — | ui | Alta | 7 |
| `F1-T5` | Borrar registros con confirmación y borrado de sus datos relacionados | — | datos | Alta | 5 |
| `F1-T6` | Pruebas de las funciones de edición y borrado | — | pruebas | Media | 4 |
| `F1-T7` | Actualizar ESTADO.md y CHANGELOG | — | tarea | Baja | 2 |

### Fase 2 — Núcleo de la propuesta

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F2-T1` | Catálogo y clientes: datos (catalogo(nombre, unidad, precio), clientes(nombre, telefono)) con migración y consultas | HU-01 | datos | Alta | 3.5 |
| `F2-T2` | Catálogo y clientes: reglas en src/lib/ con pruebas, incluido el caso «Cambiar un precio del catálogo no altera cotizaciones ya guardadas» | HU-01 | lógica | Alta | 4.5 |
| `F2-T3` | Catálogo y clientes: pantalla (Catálogo con búsqueda y selector de ítems dentro de la cotización) | HU-01 | ui | Alta | 6.5 |
| `F2-T4` | Catálogo y clientes: estados vacíos, carga y errores con mensajes en español | HU-01 | ui | Media | 2 |
| `F2-T5` | Catálogo y clientes: verificación manual de HU-01 en un teléfono y CHANGELOG | HU-01 | pruebas | Media | 2 |
| `F2-T6` | Cotización en PDF con logo: datos (negocio(nombre, logo_uri, telefono, condiciones)) con migración y consultas | HU-02 | datos | Alta | 3.5 |
| `F2-T7` | Cotización en PDF con logo: reglas en src/lib/ con pruebas, incluido el caso «Sin logo cargado el PDF igual se genera» | HU-02 | lógica | Alta | 4.5 |
| `F2-T8` | Cotización en PDF con logo: pantalla (Ajustes del negocio y botón Compartir en el detalle) | HU-02 | ui | Alta | 6.5 |
| `F2-T9` | Cotización en PDF con logo: estados vacíos, carga y errores con mensajes en español | HU-02 | ui | Media | 2 |
| `F2-T10` | Cotización en PDF con logo: verificación manual de HU-02 en un teléfono y CHANGELOG | HU-02 | pruebas | Media | 2 |
| `F2-T11` | Enlace de aprobación para el cliente: datos (cotizaciones(token, estado, aprobada_en)) con migración y consultas | HU-03 | datos | Alta | 6 |
| `F2-T12` | Enlace de aprobación para el cliente: reglas en src/lib/ con pruebas, incluido el caso «Un enlace vencido o ya respondido no se puede aprobar de nuevo» | HU-03 | lógica | Alta | 7.5 |
| `F2-T13` | Enlace de aprobación para el cliente: pantalla (Página web de la cotización y botón Copiar enlace) | HU-03 | ui | Alta | 7.5 |
| `F2-T14` | Enlace de aprobación para el cliente: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) | HU-03 | integración | Alta | 4.5 |
| `F2-T15` | Enlace de aprobación para el cliente: estados vacíos, carga y errores con mensajes en español | HU-03 | ui | Media | 3 |
| `F2-T16` | Enlace de aprobación para el cliente: verificación manual de HU-03 en un teléfono y CHANGELOG | HU-03 | pruebas | Media | 1.5 |

### Fase 3 — Diferenciador

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F3-T1` | Aviso de cotización abierta: datos (aperturas(cotizacion_id, fecha)) con migración y consultas | HU-04 | datos | Alta | 2.5 |
| `F3-T2` | Aviso de cotización abierta: reglas en src/lib/ con pruebas, incluido el caso «Varias aperturas no generan avisos repetidos» | HU-04 | lógica | Alta | 3 |
| `F3-T3` | Aviso de cotización abierta: pantalla (Marca Vista en la lista y el detalle) | HU-04 | ui | Alta | 3 |
| `F3-T4` | Aviso de cotización abierta: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) | HU-04 | integración | Alta | 2 |
| `F3-T5` | Aviso de cotización abierta: estados vacíos, carga y errores con mensajes en español | HU-04 | ui | Media | 1 |
| `F3-T6` | Aviso de cotización abierta: verificación manual de HU-04 en un teléfono y CHANGELOG | HU-04 | pruebas | Media | 0.5 |
| `F3-T7` | Lista de seguimiento de pendientes: datos (cotizaciones(ultimo_contacto)) con migración y consultas | HU-05 | datos | Alta | 2.5 |
| `F3-T8` | Lista de seguimiento de pendientes: reglas en src/lib/ con pruebas, incluido el caso «Una aprobada o rechazada sale de la lista» | HU-05 | lógica | Alta | 3 |
| `F3-T9` | Lista de seguimiento de pendientes: pantalla (Seguimiento con botón de WhatsApp) | HU-05 | ui | Alta | 4 |
| `F3-T10` | Lista de seguimiento de pendientes: estados vacíos, carga y errores con mensajes en español | HU-05 | ui | Media | 1 |
| `F3-T11` | Lista de seguimiento de pendientes: verificación manual de HU-05 en un teléfono y CHANGELOG | HU-05 | pruebas | Media | 1 |
| `F3-T12` | Anticipo y saldo: datos (pagos(cotizacion_id, monto, fecha, medio)) con migración y consultas | HU-06 | datos | Alta | 2.5 |
| `F3-T13` | Anticipo y saldo: reglas en src/lib/ con pruebas, incluido el caso «No se acepta un pago mayor al saldo» | HU-06 | lógica | Alta | 3 |
| `F3-T14` | Anticipo y saldo: pantalla (Sección Pagos en el detalle) | HU-06 | ui | Alta | 4 |
| `F3-T15` | Anticipo y saldo: estados vacíos, carga y errores con mensajes en español | HU-06 | ui | Media | 1 |
| `F3-T16` | Anticipo y saldo: verificación manual de HU-06 en un teléfono y CHANGELOG | HU-06 | pruebas | Media | 1 |

### Fase 4 — Piloto y lanzamiento

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F4-T1` | Preparar datos de ejemplo y guía de uso de una página | — | tarea | Media | 4 |
| `F4-T2` | Respaldo y restauración de la base antes de entregar la app a un cliente | — | datos | Alta | 8 |
| `F4-T3` | Generar el APK (configurar EAS o compilación local) | — | tarea | Alta | 6 |
| `F4-T4` | Instalar en 1 a 3 clientes piloto y explicar el uso | — | tarea | Alta | 8 |
| `F4-T5` | Seguimiento semanal durante dos semanas y registro de problemas | — | pruebas | Alta | 20 |
| `F4-T6` | Corregir los errores del piloto | — | tarea | Alta | 18 |
| `F4-T7` | Íconos, nombre, textos y capturas para el README | — | ui | Media | 5 |
| `F4-T8` | Publicar el release v1.0.0 y anotar precio acordado | — | tarea | Alta | 3 |

## 4. Trazabilidad

| Historia | Función | Tareas |
|---|---|---|
| HU-01 | Catálogo y clientes | F2-T1, F2-T2, F2-T3, F2-T4, F2-T5 |
| HU-02 | Cotización en PDF con logo | F2-T6, F2-T7, F2-T8, F2-T9, F2-T10 |
| HU-03 | Enlace de aprobación para el cliente | F2-T11, F2-T12, F2-T13, F2-T14, F2-T15, F2-T16 |
| HU-04 | Aviso de cotización abierta | F3-T1, F3-T2, F3-T3, F3-T4, F3-T5, F3-T6 |
| HU-05 | Lista de seguimiento de pendientes | F3-T7, F3-T8, F3-T9, F3-T10, F3-T11 |
| HU-06 | Anticipo y saldo | F3-T12, F3-T13, F3-T14, F3-T15, F3-T16 |
