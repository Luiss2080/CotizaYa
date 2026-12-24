/** Clientes del negocio: lista con lo cotizado y lo que falta cobrar, alta, edición, favoritos y borrado. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { hoyISO } from '../lib/format';

export type Cliente = {
  id: number;
  nombre: string;
  telefono: string | null;
  direccion: string | null;
  nota: string | null;
  favorito: number;
  creado_en: string | null;
};

export type ClienteResumen = Cliente & { cotizaciones: number; aceptadas: number; cotizado: number; porCobrar: number; ultima: string | null };

const COLUMNAS = 'k.id, k.nombre, k.telefono, k.direccion, k.nota, k.favorito, k.creado_en';
const TOTAL = "ROUND(COALESCE((SELECT SUM(ROUND(i.cantidad * i.precio, 2)) FROM items i WHERE i.cotizacion_id = c.id), 0) * (1 - c.descuento / 100.0), 2)";
const PAGADO = 'COALESCE((SELECT SUM(p.monto) FROM pagos p WHERE p.cotizacion_id = c.id), 0)';

const SELECT_RESUMEN = `SELECT ${COLUMNAS},
  COUNT(c.id) AS cotizaciones,
  COALESCE(SUM(CASE WHEN c.estado IN ('aprobada','en_trabajo','terminada','cobrada') THEN 1 ELSE 0 END), 0) AS aceptadas,
  COALESCE(SUM(${TOTAL}), 0) AS cotizado,
  COALESCE(SUM(CASE WHEN c.estado IN ('aprobada','en_trabajo','terminada') THEN ${TOTAL} - ${PAGADO} ELSE 0 END), 0) AS porCobrar,
  MAX(c.fecha) AS ultima
  FROM clientes k LEFT JOIN cotizaciones c ON c.cliente_id = k.id`;

/** Clientes con su resumen; filtra por texto (nombre o teléfono) y solo favoritos si se pide. */
export function listarClientes(db: SQLiteDatabase, f: { texto?: string; favoritos?: boolean; limite?: number; desde?: number } = {}): Promise<ClienteResumen[]> {
  const t = (f.texto ?? '').trim().toLowerCase();
  return db.getAllAsync<ClienteResumen>(
    `${SELECT_RESUMEN} WHERE (? = '' OR lower(k.nombre) LIKE ? OR k.telefono LIKE ?) AND (? = 0 OR k.favorito = 1)
     GROUP BY k.id ORDER BY k.favorito DESC, k.nombre COLLATE NOCASE LIMIT ? OFFSET ?`,
    t, `%${t}%`, `%${t}%`, f.favoritos ? 1 : 0, f.limite ?? 1000, f.desde ?? 0,
  );
}

export function resumenCliente(db: SQLiteDatabase, id: number): Promise<ClienteResumen | null> {
  return db.getFirstAsync<ClienteResumen>(`${SELECT_RESUMEN} WHERE k.id = ? GROUP BY k.id`, id);
}

export function obtenerCliente(db: SQLiteDatabase, id: number): Promise<Cliente | null> {
  return db.getFirstAsync<Cliente>(`SELECT ${COLUMNAS} FROM clientes k WHERE k.id = ?`, id);
}

export async function contarClientes(db: SQLiteDatabase): Promise<number> {
  return (await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM clientes'))?.n ?? 0;
}

export type DatosCliente = { nombre: string; telefono: string | null; direccion: string | null; nota: string | null };

/** Otro cliente con el mismo nombre (para avisar de repetidos). */
export function clienteConNombre(db: SQLiteDatabase, nombre: string, excluir?: number): Promise<Cliente | null> {
  return db.getFirstAsync<Cliente>(`SELECT ${COLUMNAS} FROM clientes k WHERE k.nombre = ? COLLATE NOCASE AND k.id != ?`, nombre.trim(), excluir ?? -1);
}

export async function guardarCliente(db: SQLiteDatabase, d: DatosCliente, id?: number): Promise<number> {
  const valores = [d.nombre.trim(), d.telefono?.trim() || null, d.direccion?.trim() || null, d.nota?.trim() || null] as const;
  if (id != null) {
    await db.runAsync('UPDATE clientes SET nombre = ?, telefono = ?, direccion = ?, nota = ? WHERE id = ?', ...valores, id);
    return id;
  }
  const r = await db.runAsync('INSERT INTO clientes (nombre, telefono, direccion, nota, creado_en) VALUES (?, ?, ?, ?, ?)', ...valores, hoyISO());
  return r.lastInsertRowId;
}

export async function cambiarFavorito(db: SQLiteDatabase, id: number, favorito: boolean): Promise<void> {
  await db.runAsync('UPDATE clientes SET favorito = ? WHERE id = ?', favorito ? 1 : 0, id);
}

/** Borra el cliente con sus cotizaciones, partidas, aperturas y pagos (en cascada). */
export async function borrarCliente(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM clientes WHERE id = ?', id);
}

/**
 * Borra los datos de las personas: clientes, cotizaciones, pagos, avisos leídos y reclamos.
 * Se quedan el catálogo, las plantillas y los datos del negocio (privacidad: datos borrables).
 */
export async function vaciarDatos(db: SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const tabla of ['pagos', 'aperturas', 'items', 'cotizaciones', 'clientes', 'avisos_leidos', 'reclamos']) await db.runAsync(`DELETE FROM ${tabla}`);
  });
}
