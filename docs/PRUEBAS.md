# Plan de pruebas — CotizaYa

## Estrategia
| Nivel | Qué cubre | Cómo |
|---|---|---|
| Unitarias | Reglas y cálculos de `src/lib/` | `npm test` |
| Tipos | Todo el proyecto | `npx tsc --noEmit` |
| Datos | Migraciones y consultas | Instalación limpia y actualización sobre datos existentes |
| Manuales | Flujos en teléfono | Casos de abajo |
| Piloto | Uso real | Dos semanas con clientes |

Las pruebas unitarias actuales cubren la validación de formularios. Cada regla nueva suma la suya.

## Casos de la base
| ID | Pasos | Resultado esperado |
|---|---|---|
| CB-01 | Instalar y abrir por primera vez | Se crea la base y se ve la lista vacía |
| CB-02 | Guardar con un campo obligatorio vacío | Avisa qué falta y no guarda |
| CB-03 | Crear un registro y reiniciar la app | El registro sigue |
| CB-04 | Repetir CB-03 en modo avión | Funciona igual |
| CB-05 | Abrir el detalle y agregar un movimiento | El total se actualiza |

## Casos de la propuesta

### HU-01 Catálogo y clientes

**Pruebas unitarias sugeridas**
- Caso correcto: se copian descripción y precio, y puedo ajustarlos sin cambiar el catálogo.
- Caso borde: Cambiar un precio del catálogo no altera cotizaciones ya guardadas.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-01a | Con datos cargados, armo una cotización y elijo ítems del catálogo | Se copian descripción y precio, y puedo ajustarlos sin cambiar el catálogo |
| CP-01b | Forzar el caso borde | Cambiar un precio del catálogo no altera cotizaciones ya guardadas |
| CP-01c | Cerrar y abrir la app después de CP-01a | El resultado se conserva |
| CP-01d | Repetir en modo avión | Funciona igual |

### HU-02 Cotización en PDF con logo

**Pruebas unitarias sugeridas**
- Caso correcto: sale con logo, cliente, ítems, total y vigencia, listo para compartir.
- Caso borde: Sin logo cargado el PDF igual se genera.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-02a | Con datos cargados, toco Generar PDF en una cotización | Sale con logo, cliente, ítems, total y vigencia, listo para compartir |
| CP-02b | Forzar el caso borde | Sin logo cargado el PDF igual se genera |
| CP-02c | Cerrar y abrir la app después de CP-02a | El resultado se conserva |
| CP-02d | Repetir en modo avión | Funciona igual |

### HU-03 Enlace de aprobación para el cliente

**Pruebas unitarias sugeridas**
- Caso correcto: la cotización pasa a aprobada con fecha y nombre.
- Caso borde: Un enlace vencido o ya respondido no se puede aprobar de nuevo.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-03a | Con datos cargados, el cliente abre el enlace y toca Aprobar | La cotización pasa a aprobada con fecha y nombre |
| CP-03b | Forzar el caso borde | Un enlace vencido o ya respondido no se puede aprobar de nuevo |
| CP-03c | Cerrar y abrir la app después de CP-03a | El resultado se conserva |
| CP-03d | Repetir sin conexión y reconectar | No se pierde ni se duplica nada |

### HU-04 Aviso de cotización abierta

**Pruebas unitarias sugeridas**
- Caso correcto: veo fecha y hora de la primera apertura.
- Caso borde: Varias aperturas no generan avisos repetidos.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-04a | Con datos cargados, el cliente abre el enlace | Veo fecha y hora de la primera apertura |
| CP-04b | Forzar el caso borde | Varias aperturas no generan avisos repetidos |
| CP-04c | Cerrar y abrir la app después de CP-04a | El resultado se conserva |
| CP-04d | Repetir sin conexión y reconectar | No se pierde ni se duplica nada |

### HU-05 Lista de seguimiento de pendientes

**Pruebas unitarias sugeridas**
- Caso correcto: veo las que no tienen respuesta, de la más antigua a la más nueva.
- Caso borde: Una aprobada o rechazada sale de la lista.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-05a | Con datos cargados, abro Seguimiento | Veo las que no tienen respuesta, de la más antigua a la más nueva |
| CP-05b | Forzar el caso borde | Una aprobada o rechazada sale de la lista |
| CP-05c | Cerrar y abrir la app después de CP-05a | El resultado se conserva |
| CP-05d | Repetir en modo avión | Funciona igual |

### HU-06 Anticipo y saldo

**Pruebas unitarias sugeridas**
- Caso correcto: el saldo es el total menos los pagos.
- Caso borde: No se acepta un pago mayor al saldo.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-06a | Con datos cargados, registro un anticipo en una aprobada | El saldo es el total menos los pagos |
| CP-06b | Forzar el caso borde | No se acepta un pago mayor al saldo |
| CP-06c | Cerrar y abrir la app después de CP-06a | El resultado se conserva |
| CP-06d | Repetir en modo avión | Funciona igual |

## Permisos y errores
- [ ] Denegar cada permiso y comprobar que hay alternativa o explicación. — pendiente: necesita un teléfono (probado en la vista web)
- [x] Llenar 1.000 registros y revisar que las listas sigan fluidas.
- [x] Actualizar desde la versión anterior sin perder datos.

## Lista antes de publicar
- [ ] Todos los casos en verde en un teléfono Android real. — pendiente: necesita un teléfono (probado en la vista web)
- [x] Respaldo y restauración probados.
- [x] Textos revisados.

## Registro de ejecución
| Fecha | Versión | Teléfono | Casos fallidos | Notas |
|---|---|---|---|---|
| | | | | |
