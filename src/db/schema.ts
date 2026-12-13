// Cada elemento es una migración. Para cambiar el esquema, agrega uno nuevo al final.
export const MIGRACIONES: string[] = [
  `CREATE TABLE clientes (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, telefono TEXT);
CREATE TABLE catalogo (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, precio REAL NOT NULL DEFAULT 0);
CREATE TABLE cotizaciones (id INTEGER PRIMARY KEY AUTOINCREMENT, cliente_id INTEGER NOT NULL REFERENCES clientes(id) ON DELETE CASCADE, concepto TEXT, fecha TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'pendiente');
CREATE TABLE items (id INTEGER PRIMARY KEY AUTOINCREMENT, cotizacion_id INTEGER NOT NULL REFERENCES cotizaciones(id) ON DELETE CASCADE, descripcion TEXT NOT NULL, cantidad REAL NOT NULL, precio REAL NOT NULL);
CREATE TABLE aperturas (id INTEGER PRIMARY KEY AUTOINCREMENT, cotizacion_id INTEGER NOT NULL REFERENCES cotizaciones(id) ON DELETE CASCADE, fecha TEXT NOT NULL);
CREATE TABLE pagos (id INTEGER PRIMARY KEY AUTOINCREMENT, cotizacion_id INTEGER NOT NULL REFERENCES cotizaciones(id) ON DELETE CASCADE, monto REAL NOT NULL, fecha TEXT NOT NULL);`,
];

export const TABLAS = ['clientes', 'catalogo', 'cotizaciones', 'items', 'aperturas', 'pagos'] as const;
