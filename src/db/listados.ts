import type { SQLiteDatabase } from 'expo-sqlite';

import { sumarDias } from '../lib/fechas';
import { hoyISO } from '../lib/format';
import { SELECT_COTIZACION, type Cotizacion } from './cotizaciones';

export type FiltroEstado = 'todas' | 'pendiente' | 'vencida' | 'aceptadas' | 'por_cobrar' | 'cobrada' | 'rechazada' | 'vistas';
export type Orden = 'recientes' | 'antiguas' | 'monto';

export const FILTROS: { valor: FiltroEstado; texto: string }[] = [
  { valor: 'todas', texto: 'Todas' },
  { valor: 'pendiente', texto: 'Esperando' },
  { valor: 'vistas', texto: 'Vistas' },
  { valor: 'aceptadas', texto: 'Aceptadas' },
  { valor: 'por_cobrar', texto: 'Por cobrar' },
  { valor: 'cobrada', texto: 'Cobradas' },
  { valor: 'vencida', texto: 'Vencidas' },
  { valor: 'rechazada', texto: 'Rechazadas' },
];

/** Total con descuento y saldo, en SQL, para filtrar y ordenar sin traer todo. */
export const TOTAL = 'ROUND(subtotal - subtotal * descuento / 100.0, 2)';

function condicion(filtro: FiltroEstado, hoy: string): string {
  // date(fecha, '+N days') no admite parámetros por columna: se compara con julianday.
  const vencida = `(estado = 'pendiente' AND julianday('${hoy}') - julianday(fecha) > vigencia_dias)`;
  switch (filtro) {
    case 'pendiente':
      return `estado = 'pendiente' AND NOT ${vencida}`;
    case 'vencida':
      return vencida;
    case 'aceptadas':
      return "estado IN ('aprobada', 'en_trabajo', 'terminada')";
    case 'por_cobrar':
      return `estado IN ('aprobada', 'en_trabajo', 'terminada') AND ${TOTAL} - pagado > 0.004`;
    case 'cobrada':
      return "estado = 'cobrada'";
    case 'rechazada':
      return "estado = 'rechazada'";
    case 'vistas':
      return "aperturas > 0 AND estado = 'pendiente'";
    default:
      return '1 = 1';
  }
}

export type Busqueda = { filtro: FiltroEstado; texto: string; orden: Orden; clienteId?: number; limite: number; desde?: number };

function donde(b: Omit<Busqueda, 'limite' | 'orden'>, hoy: string): { sql: string; args: (string | number | null)[] } {
  const texto = b.texto.trim().toLowerCase();
  const numero = Number(texto.replace(/[^0-9]/g, '')) || -1;
  return {
    sql: `${condicion(b.filtro, hoy)} AND (? = '' OR lower(cliente) LIKE ? OR lower(concepto) LIKE ? OR numero = ?) AND (? IS NULL OR cliente_id = ?)`,
    args: [texto, `%${texto}%`, `%${texto}%`, numero, b.clienteId ?? null, b.clienteId ?? null],
  };
}

/** Lista de cotizaciones con filtro por estado, búsqueda (cliente, trabajo o número) y orden. Pagina en SQL. */
export function buscarCotizaciones(db: SQLiteDatabase, b: Busqueda, hoy = hoyISO()): Promise<Cotizacion[]> {
  const orden = b.orden === 'monto' ? `${TOTAL} DESC, id DESC` : b.orden === 'antiguas' ? 'fecha ASC, id ASC' : 'fecha DESC, id DESC';
  const w = donde(b, hoy);
  return db.getAllAsync<Cotizacion>(`SELECT * FROM (${SELECT_COTIZACION}) WHERE ${w.sql} ORDER BY ${orden} LIMIT ? OFFSET ?`, ...w.args, b.limite, b.desde ?? 0);
}

/** Cuántas hay con ese filtro y búsqueda, y la suma de sus totales (para «Ver más» y el resumen). */
export async function contarCotizaciones(db: SQLiteDatabase, b: Omit<Busqueda, 'limite' | 'orden'>, hoy = hoyISO()): Promise<{ cantidad: number; total: number; saldo: number }> {
  const w = donde(b, hoy);
  const f = await db.getFirstAsync<{ cantidad: number; total: number | null; saldo: number | null }>(
    `SELECT COUNT(*) AS cantidad, SUM(${TOTAL}) AS total, SUM(CASE WHEN estado IN ('aprobada','en_trabajo','terminada') THEN ${TOTAL} - pagado ELSE 0 END) AS saldo FROM (${SELECT_COTIZACION}) WHERE ${w.sql}`,
    ...w.args,
  );
  return { cantidad: f?.cantidad ?? 0, total: f?.total ?? 0, saldo: f?.saldo ?? 0 };
}

export const PAGINA = 40;

/** Cuántas cotizaciones hay en cada filtro (para los chips). */
export async function contarPorFiltro(db: SQLiteDatabase, hoy = hoyISO()): Promise<Record<FiltroEstado, number>> {
  const partes = FILTROS.map((f) => `SUM(CASE WHEN ${condicion(f.valor, hoy)} THEN 1 ELSE 0 END) AS ${f.valor}`).join(', ');
  const fila = await db.getFirstAsync<Record<FiltroEstado, number | null>>(`SELECT ${partes} FROM (${SELECT_COTIZACION})`);
  return Object.fromEntries(FILTROS.map((f) => [f.valor, fila?.[f.valor] ?? 0])) as Record<FiltroEstado, number>;
}

/** HU-05: las que esperan respuesta, de la más antigua a la más nueva (RP-05: las respondidas no entran). */
export function listarSeguimiento(db: SQLiteDatabase): Promise<Cotizacion[]> {
  return db.getAllAsync<Cotizacion>(`SELECT * FROM (${SELECT_COTIZACION}) WHERE estado = 'pendiente' ORDER BY fecha ASC, id ASC`);
}

export type ResumenInicio = { porCobrar: number; trabajosPorCobrar: number; esperando: number; montoEsperando: number; aceptadasMes: number; cobradoMes: number; vencenPronto: number };

/** Números del Inicio, calculados desde las partidas y los pagos. */
export async function resumenInicio(db: SQLiteDatabase, hoy = hoyISO()): Promise<ResumenInicio> {
  const mes = hoy.slice(0, 7);
  const enTres = sumarDias(hoy, 3);
  const f = await db.getFirstAsync<ResumenInicio>(
    `SELECT
      COALESCE(SUM(CASE WHEN estado IN ('aprobada','en_trabajo','terminada') THEN ${TOTAL} - pagado ELSE 0 END), 0) AS porCobrar,
      COALESCE(SUM(CASE WHEN estado IN ('aprobada','en_trabajo','terminada') AND ${TOTAL} - pagado > 0.004 THEN 1 ELSE 0 END), 0) AS trabajosPorCobrar,
      COALESCE(SUM(CASE WHEN estado = 'pendiente' AND julianday(?) - julianday(fecha) <= vigencia_dias THEN 1 ELSE 0 END), 0) AS esperando,
      COALESCE(SUM(CASE WHEN estado = 'pendiente' AND julianday(?) - julianday(fecha) <= vigencia_dias THEN ${TOTAL} ELSE 0 END), 0) AS montoEsperando,
      COALESCE(SUM(CASE WHEN aprobada_en LIKE ? THEN 1 ELSE 0 END), 0) AS aceptadasMes,
      COALESCE(SUM(CASE WHEN estado = 'pendiente' AND julianday(?) - julianday(fecha) <= vigencia_dias AND julianday(?) - julianday(fecha) > vigencia_dias THEN 1 ELSE 0 END), 0) AS vencenPronto,
      0 AS cobradoMes
     FROM (${SELECT_COTIZACION})`,
    hoy, hoy, `${mes}%`, hoy, enTres,
  );
  const cobrado = await db.getFirstAsync<{ s: number | null }>('SELECT SUM(monto) AS s FROM pagos WHERE fecha LIKE ?', `${mes}%`);
  return { ...(f as ResumenInicio), cobradoMes: cobrado?.s ?? 0 };
}

export type Actividad = { tipo: 'cotizacion' | 'pago' | 'aprobada' | 'apertura'; id: number; cotizacion_id: number; titulo: string; detalle: string; fecha: string; monto: number | null };

/** Últimos movimientos del negocio para el Inicio (cotizaciones, pagos, aprobaciones y aperturas). */
export function actividadReciente(db: SQLiteDatabase, limite = 8): Promise<Actividad[]> {
  return db.getAllAsync<Actividad>(
    `SELECT * FROM (
      SELECT 'cotizacion' AS tipo, c.id, c.id AS cotizacion_id, k.nombre AS titulo, c.concepto AS detalle, COALESCE(c.actualizado_en, c.fecha) AS fecha, NULL AS monto
        FROM cotizaciones c JOIN clientes k ON k.id = c.cliente_id
      UNION ALL
      SELECT 'pago', p.id, p.cotizacion_id, k.nombre, c.concepto, p.fecha || 'T' || COALESCE(p.hora, '00:00'), p.monto
        FROM pagos p JOIN cotizaciones c ON c.id = p.cotizacion_id JOIN clientes k ON k.id = c.cliente_id
      UNION ALL
      SELECT 'aprobada', c.id, c.id, k.nombre, c.concepto, c.aprobada_en, NULL
        FROM cotizaciones c JOIN clientes k ON k.id = c.cliente_id WHERE c.aprobada_en IS NOT NULL
      UNION ALL
      SELECT 'apertura', a.id, a.cotizacion_id, k.nombre, c.concepto, a.fecha, NULL
        FROM aperturas a JOIN cotizaciones c ON c.id = a.cotizacion_id JOIN clientes k ON k.id = c.cliente_id
     ) ORDER BY fecha DESC LIMIT ?`,
    limite,
  );
}
