/** Consultas de Estadísticas: cotizado, aceptado y cobrado por mes, tasa de aceptación y rankings. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { inicioMes, sumarMeses } from '../lib/fechas';
import { SELECT_COTIZACION } from './cotizaciones';
import { TOTAL } from './listados';

export type MesCotizado = { mes: string; cotizado: number; aceptado: number; cobrado: number };
export type Embudo = { total: number; esperando: number; aceptadas: number; rechazadas: number; vencidas: number };
export type Ranking = { clave: string; texto: string; valor: number; id?: number };

const ACEPTADA = "estado IN ('aprobada','en_trabajo','terminada','cobrada')";

/** Una fila por mes de los últimos `meses`, con ceros donde no hubo movimiento. */
export async function serieMeses(db: SQLiteDatabase, hoy: string, meses: number): Promise<MesCotizado[]> {
  const desde = sumarMeses(inicioMes(hoy), -(meses - 1));
  const [cot, pag] = await Promise.all([
    db.getAllAsync<{ mes: string; cotizado: number; aceptado: number }>(
      `SELECT substr(fecha, 1, 7) AS mes, SUM(${TOTAL}) AS cotizado, SUM(CASE WHEN ${ACEPTADA} THEN ${TOTAL} ELSE 0 END) AS aceptado
       FROM (${SELECT_COTIZACION}) WHERE fecha >= ? GROUP BY mes`,
      desde,
    ),
    db.getAllAsync<{ mes: string; cobrado: number }>('SELECT substr(fecha, 1, 7) AS mes, SUM(monto) AS cobrado FROM pagos WHERE fecha >= ? GROUP BY mes', desde),
  ]);
  return Array.from({ length: meses }, (_, i) => {
    const mes = sumarMeses(desde, i);
    const clave = mes.slice(0, 7);
    const c = cot.find((x) => x.mes === clave);
    return { mes, cotizado: c?.cotizado ?? 0, aceptado: c?.aceptado ?? 0, cobrado: pag.find((x) => x.mes === clave)?.cobrado ?? 0 };
  });
}

/** Cuántas se aceptaron, rechazaron, vencieron o siguen esperando desde `desde`. */
export async function embudo(db: SQLiteDatabase, desde: string, hoy: string): Promise<Embudo> {
  const f = await db.getFirstAsync<Embudo>(
    `SELECT COUNT(*) AS total,
      SUM(CASE WHEN estado = 'pendiente' AND julianday(fecha) + vigencia_dias >= julianday(?) THEN 1 ELSE 0 END) AS esperando,
      SUM(CASE WHEN ${ACEPTADA} THEN 1 ELSE 0 END) AS aceptadas,
      SUM(CASE WHEN estado = 'rechazada' THEN 1 ELSE 0 END) AS rechazadas,
      SUM(CASE WHEN estado = 'pendiente' AND julianday(fecha) + vigencia_dias < julianday(?) THEN 1 ELSE 0 END) AS vencidas
     FROM cotizaciones WHERE fecha >= ?`,
    hoy, hoy, desde,
  );
  return { total: f?.total ?? 0, esperando: f?.esperando ?? 0, aceptadas: f?.aceptadas ?? 0, rechazadas: f?.rechazadas ?? 0, vencidas: f?.vencidas ?? 0 };
}

/** Los clientes con más monto aceptado desde `desde`. */
export function topClientes(db: SQLiteDatabase, desde: string, limite = 5): Promise<Ranking[]> {
  return db.getAllAsync<Ranking>(
    `SELECT CAST(cliente_id AS TEXT) AS clave, cliente AS texto, cliente_id AS id, SUM(${TOTAL}) AS valor
     FROM (${SELECT_COTIZACION}) WHERE ${ACEPTADA} AND fecha >= ? GROUP BY cliente_id ORDER BY valor DESC LIMIT ?`,
    desde, limite,
  );
}

/** Lo aceptado por rubro (según el catálogo de cada partida), para ver qué trabajo rinde más. */
export function porRubro(db: SQLiteDatabase, desde: string): Promise<Ranking[]> {
  return db.getAllAsync<Ranking>(
    `SELECT COALESCE(g.categoria, 'otros') AS clave, COALESCE(g.categoria, 'otros') AS texto, SUM(i.cantidad * i.precio) AS valor
     FROM items i JOIN cotizaciones c ON c.id = i.cotizacion_id LEFT JOIN catalogo g ON g.id = i.catalogo_id
     WHERE c.${ACEPTADA} AND c.fecha >= ? GROUP BY clave ORDER BY valor DESC LIMIT 6`,
    desde,
  );
}
