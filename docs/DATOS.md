# Modelo de datos — CotizaYa

Base SQLite local (expo-sqlite). La parte 1 describe **las tablas que ya existen en el código**; la parte 2, los **cambios propuestos** para la propuesta.

## Convenciones
- Claves `id INTEGER PRIMARY KEY AUTOINCREMENT`; referencias `<entidad>_id`.
- Fechas como texto ISO 8601. Importes como `REAL`, redondeados a 2 decimales al calcular.
- Las migraciones van en `src/db/schema.ts`: se agrega una al final y **nunca se edita una publicada**.
- Activar `PRAGMA foreign_keys = ON` y usar transacciones cuando se escriben varias tablas.
- Consultas siempre con parámetros, sin concatenar texto del usuario.

## 1. Tablas actuales

### `clientes`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| nombre | TEXT | Texto |
| telefono | TEXT | Teléfono con código de país para WhatsApp |

### `catalogo`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| nombre | TEXT | Texto |
| precio | REAL | Importe en Bs, mayor o igual a 0 |

### `cotizaciones`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| cliente_id | INTEGER | Referencia a la tabla relacionada |
| concepto | TEXT | Texto |
| fecha | TEXT | Fecha en formato ISO 8601 |
| estado | TEXT | Texto |

### `items`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| cotizacion_id | INTEGER | Referencia a la tabla relacionada |
| descripcion | TEXT | Texto |
| cantidad | INTEGER | Número |
| precio | REAL | Importe en Bs, mayor o igual a 0 |

### `aperturas`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| cotizacion_id | INTEGER | Referencia a la tabla relacionada |
| fecha | TEXT | Fecha en formato ISO 8601 |

### `pagos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| cotizacion_id | INTEGER | Referencia a la tabla relacionada |
| monto | REAL | Importe en Bs, mayor o igual a 0 |
| fecha | TEXT | Fecha en formato ISO 8601 |

## 2. Cambios propuestos

El SQL es una guía. Antes de aplicarlo, comparalo con las tablas actuales: si un concepto ya existe con otro nombre, reutilizalo en lugar de duplicarlo, y definí las referencias y valores por defecto.

### HU-01 Catálogo y clientes

Columnas nuevas en `catalogo`:

```sql
ALTER TABLE catalogo ADD COLUMN unidad TEXT;
```

- `unidad`: texto.

La tabla `clientes` ya tiene los campos necesarios (nombre, telefono).

Regla a respetar: Cambiar un precio del catálogo no altera cotizaciones ya guardadas.

### HU-02 Cotización en PDF con logo

Tabla nueva `negocio`:

```sql
CREATE TABLE negocio (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT,
  logo_uri TEXT,
  telefono TEXT,
  condiciones TEXT
);
```

- `nombre`: texto.
- `logo_uri`: ruta local del archivo.
- `telefono`: teléfono con código de país para whatsapp.
- `condiciones`: texto.

Regla a respetar: Sin logo cargado el PDF igual se genera.

### HU-03 Enlace de aprobación para el cliente

Columnas nuevas en `cotizaciones`:

```sql
ALTER TABLE cotizaciones ADD COLUMN token TEXT;
ALTER TABLE cotizaciones ADD COLUMN aprobada_en TEXT;
```

- `token`: identificador aleatorio largo para enlaces.
- `aprobada_en`: fecha en formato iso 8601.

Regla a respetar: Un enlace vencido o ya respondido no se puede aprobar de nuevo.

### HU-04 Aviso de cotización abierta

La tabla `aperturas` ya tiene los campos necesarios (cotizacion_id, fecha).

Regla a respetar: Varias aperturas no generan avisos repetidos.

### HU-05 Lista de seguimiento de pendientes

Columnas nuevas en `cotizaciones`:

```sql
ALTER TABLE cotizaciones ADD COLUMN ultimo_contacto TEXT;
```

- `ultimo_contacto`: texto.

Regla a respetar: Una aprobada o rechazada sale de la lista.

### HU-06 Anticipo y saldo

Columnas nuevas en `pagos`:

```sql
ALTER TABLE pagos ADD COLUMN medio TEXT;
```

- `medio`: texto.

Regla a respetar: No se acepta un pago mayor al saldo.

## 3. Integridad y validaciones
- RP-01: Cambiar un precio del catálogo no altera cotizaciones ya guardadas. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-02: Sin logo cargado el PDF igual se genera. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-03: Un enlace vencido o ya respondido no se puede aprobar de nuevo. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-04: Varias aperturas no generan avisos repetidos. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-05: Una aprobada o rechazada sale de la lista. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-06: No se acepta un pago mayor al saldo. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.

## 4. Índices recomendados
- Un índice por cada columna `_id` usada en listados.
- Un índice por las fechas que se filtran.

## 5. Respaldo y privacidad
- Exportar todas las tablas a un archivo con fecha y permitir restaurarlo en una instalación limpia.
- No guardar datos que ninguna pantalla use.
- Borrar un registro borra también sus fotos y archivos.
