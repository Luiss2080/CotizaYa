// Cada elemento es una migración. Para cambiar el esquema, agrega uno nuevo al final;
// nunca edites uno ya publicado.
export const MIGRACIONES: string[] = [
  `CREATE TABLE clientes (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, telefono TEXT);
CREATE TABLE catalogo (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, precio REAL NOT NULL DEFAULT 0);
CREATE TABLE cotizaciones (id INTEGER PRIMARY KEY AUTOINCREMENT, cliente_id INTEGER NOT NULL REFERENCES clientes(id) ON DELETE CASCADE, concepto TEXT, fecha TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'pendiente');
CREATE TABLE items (id INTEGER PRIMARY KEY AUTOINCREMENT, cotizacion_id INTEGER NOT NULL REFERENCES cotizaciones(id) ON DELETE CASCADE, descripcion TEXT NOT NULL, cantidad REAL NOT NULL, precio REAL NOT NULL);
CREATE TABLE aperturas (id INTEGER PRIMARY KEY AUTOINCREMENT, cotizacion_id INTEGER NOT NULL REFERENCES cotizaciones(id) ON DELETE CASCADE, fecha TEXT NOT NULL);
CREATE TABLE pagos (id INTEGER PRIMARY KEY AUTOINCREMENT, cotizacion_id INTEGER NOT NULL REFERENCES cotizaciones(id) ON DELETE CASCADE, monto REAL NOT NULL, fecha TEXT NOT NULL);`,
  // v2: catálogo con unidad, tipo y rubro (HU-01); datos del negocio (HU-02); enlace, aprobación y
  // seguimiento (HU-03, HU-05); partidas con tipo y unidad; pagos con medio (HU-06); ajustes,
  // plantillas, avisos leídos, reclamos e índices.
  `ALTER TABLE clientes ADD COLUMN direccion TEXT;
ALTER TABLE clientes ADD COLUMN nota TEXT;
ALTER TABLE clientes ADD COLUMN favorito INTEGER NOT NULL DEFAULT 0;
ALTER TABLE clientes ADD COLUMN creado_en TEXT;
ALTER TABLE catalogo ADD COLUMN unidad TEXT;
ALTER TABLE catalogo ADD COLUMN tipo TEXT NOT NULL DEFAULT 'material';
ALTER TABLE catalogo ADD COLUMN categoria TEXT NOT NULL DEFAULT 'otros';
ALTER TABLE catalogo ADD COLUMN activo INTEGER NOT NULL DEFAULT 1;
ALTER TABLE cotizaciones ADD COLUMN numero INTEGER;
ALTER TABLE cotizaciones ADD COLUMN vigencia_dias INTEGER NOT NULL DEFAULT 15;
ALTER TABLE cotizaciones ADD COLUMN descuento REAL NOT NULL DEFAULT 0;
ALTER TABLE cotizaciones ADD COLUMN notas TEXT;
ALTER TABLE cotizaciones ADD COLUMN token TEXT;
ALTER TABLE cotizaciones ADD COLUMN aprobada_en TEXT;
ALTER TABLE cotizaciones ADD COLUMN aprobada_por TEXT;
ALTER TABLE cotizaciones ADD COLUMN firma TEXT;
ALTER TABLE cotizaciones ADD COLUMN rechazada_en TEXT;
ALTER TABLE cotizaciones ADD COLUMN motivo_rechazo TEXT;
ALTER TABLE cotizaciones ADD COLUMN ultimo_contacto TEXT;
ALTER TABLE cotizaciones ADD COLUMN vista_avisada INTEGER NOT NULL DEFAULT 0;
ALTER TABLE cotizaciones ADD COLUMN trabajo_inicio TEXT;
ALTER TABLE cotizaciones ADD COLUMN trabajo_fin TEXT;
ALTER TABLE cotizaciones ADD COLUMN creado_por TEXT;
ALTER TABLE cotizaciones ADD COLUMN actualizado_en TEXT;
ALTER TABLE items ADD COLUMN tipo TEXT NOT NULL DEFAULT 'material';
ALTER TABLE items ADD COLUMN unidad TEXT;
ALTER TABLE items ADD COLUMN catalogo_id INTEGER REFERENCES catalogo(id) ON DELETE SET NULL;
ALTER TABLE items ADD COLUMN orden INTEGER NOT NULL DEFAULT 0;
ALTER TABLE aperturas ADD COLUMN origen TEXT;
ALTER TABLE pagos ADD COLUMN medio TEXT NOT NULL DEFAULT 'efectivo';
ALTER TABLE pagos ADD COLUMN nota TEXT;
ALTER TABLE pagos ADD COLUMN numero INTEGER;
ALTER TABLE pagos ADD COLUMN hora TEXT;
ALTER TABLE pagos ADD COLUMN registrado_por TEXT;
CREATE TABLE IF NOT EXISTS negocio (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT, logo_uri TEXT, telefono TEXT, condiciones TEXT);
CREATE TABLE IF NOT EXISTS ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS plantillas (id INTEGER PRIMARY KEY AUTOINCREMENT, clave TEXT NOT NULL UNIQUE, nombre TEXT NOT NULL, texto TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS avisos_leidos (clave TEXT PRIMARY KEY, leido_en TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reclamos (id INTEGER PRIMARY KEY AUTOINCREMENT, tema TEXT NOT NULL, detalle TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'abierto', creado_en TEXT NOT NULL, actualizado_en TEXT NOT NULL, nota TEXT);
UPDATE cotizaciones SET token = lower(hex(randomblob(16))) WHERE token IS NULL;
UPDATE cotizaciones SET numero = id WHERE numero IS NULL;
UPDATE pagos SET numero = id WHERE numero IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_cotizaciones_token ON cotizaciones (token);
CREATE INDEX IF NOT EXISTS idx_cotizaciones_cliente ON cotizaciones (cliente_id, fecha);
CREATE INDEX IF NOT EXISTS idx_cotizaciones_estado ON cotizaciones (estado, fecha);
CREATE INDEX IF NOT EXISTS idx_items_cotizacion ON items (cotizacion_id, orden);
CREATE INDEX IF NOT EXISTS idx_pagos_cotizacion ON pagos (cotizacion_id, fecha);
CREATE INDEX IF NOT EXISTS idx_pagos_fecha ON pagos (fecha);
CREATE INDEX IF NOT EXISTS idx_aperturas_cotizacion ON aperturas (cotizacion_id, fecha);
CREATE INDEX IF NOT EXISTS idx_catalogo_categoria ON catalogo (categoria, nombre);
CREATE INDEX IF NOT EXISTS idx_reclamos_estado ON reclamos (estado, creado_en);`,
];

/** Tablas de datos de un negocio, en orden de inserción (respaldo y restauración). */
export const TABLAS = ['clientes', 'catalogo', 'cotizaciones', 'items', 'aperturas', 'pagos', 'negocio', 'ajustes', 'plantillas', 'avisos_leidos', 'reclamos'] as const;

/** Base de cuentas: usuarios con rol y la sesión recordada. */
export const MIGRACIONES_CUENTAS: string[] = [
  `CREATE TABLE usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario TEXT NOT NULL UNIQUE COLLATE NOCASE, nombre TEXT NOT NULL, rol TEXT NOT NULL, tienda TEXT NOT NULL, sal TEXT NOT NULL, clave_hash TEXT NOT NULL, activo INTEGER NOT NULL DEFAULT 1, creado_en TEXT NOT NULL, avatar TEXT);
CREATE TABLE sesion (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);`,
];
