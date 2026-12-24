import type { SQLiteDatabase } from 'expo-sqlite';

import { calcularTotales, estadoTrasPagos, puedeResponder, saldoDe, validarNombreAprobacion, type Estado, type Partida } from '../lib/cotizacion';
import { hoyISO } from '../lib/format';

export type Cotizacion = {
  id: number;
  numero: number;
  cliente_id: number;
  cliente: string;
  telefono: string | null;
  concepto: string;
  fecha: string;
  estado: Estado;
  vigencia_dias: number;
  descuento: number;
  notas: string | null;
  token: string | null;
  aprobada_en: string | null;
  aprobada_por: string | null;
  firma: string | null;
  rechazada_en: string | null;
  motivo_rechazo: string | null;
  ultimo_contacto: string | null;
  vista_avisada: number;
  trabajo_inicio: string | null;
  trabajo_fin: string | null;
  creado_por: string | null;
  /** Calculados en SQL desde las partidas y los pagos (RB-05). */
  subtotal: number;
  pagado: number;
  aperturas: number;
  primera_apertura: string | null;
};

export type ItemGuardado = Partida & { id: number; orden: number };
export type Pago = { id: number; monto: number; fecha: string; hora: string | null; medio: string; nota: string | null; numero: number; registrado_por: string | null };

/** Columnas de la lista: el subtotal y lo pagado salen de las partidas y los pagos. */
export const SELECT_COTIZACION = `SELECT c.id, c.numero, c.cliente_id, k.nombre AS cliente, k.telefono, c.concepto, c.fecha, c.estado,
  c.vigencia_dias, c.descuento, c.notas, c.token, c.aprobada_en, c.aprobada_por, c.firma, c.rechazada_en, c.motivo_rechazo,
  c.ultimo_contacto, c.vista_avisada, c.trabajo_inicio, c.trabajo_fin, c.creado_por,
  COALESCE((SELECT SUM(ROUND(i.cantidad * i.precio, 2)) FROM items i WHERE i.cotizacion_id = c.id), 0) AS subtotal,
  COALESCE((SELECT SUM(p.monto) FROM pagos p WHERE p.cotizacion_id = c.id), 0) AS pagado,
  (SELECT COUNT(*) FROM aperturas a WHERE a.cotizacion_id = c.id) AS aperturas,
  (SELECT MIN(a.fecha) FROM aperturas a WHERE a.cotizacion_id = c.id) AS primera_apertura
  FROM cotizaciones c JOIN clientes k ON k.id = c.cliente_id`;

/** Total con el descuento aplicado (se calcula, no se guarda). */
export const totalDe = (c: Pick<Cotizacion, 'subtotal' | 'descuento'>) => calcularTotales([{ tipo: 'material', cantidad: 1, precio: c.subtotal }], c.descuento).total;
export const saldoCotizacion = (c: Pick<Cotizacion, 'subtotal' | 'descuento' | 'pagado'>) => saldoDe(totalDe(c), [{ monto: c.pagado }]);

export function obtenerCotizacion(db: SQLiteDatabase, id: number): Promise<Cotizacion | null> {
  return db.getFirstAsync<Cotizacion>(`${SELECT_COTIZACION} WHERE c.id = ?`, id);
}

export function obtenerPorToken(db: SQLiteDatabase, token: string): Promise<Cotizacion | null> {
  return db.getFirstAsync<Cotizacion>(`${SELECT_COTIZACION} WHERE c.token = ?`, token);
}

export function listarItems(db: SQLiteDatabase, id: number): Promise<ItemGuardado[]> {
  return db.getAllAsync<ItemGuardado>('SELECT id, tipo, descripcion, cantidad, precio, unidad, catalogo_id, orden FROM items WHERE cotizacion_id = ? ORDER BY orden, id', id);
}

export function listarPagos(db: SQLiteDatabase, id: number): Promise<Pago[]> {
  return db.getAllAsync<Pago>('SELECT id, monto, fecha, hora, medio, nota, numero, registrado_por FROM pagos WHERE cotizacion_id = ? ORDER BY fecha DESC, id DESC', id);
}

export function listarAperturas(db: SQLiteDatabase, id: number): Promise<{ id: number; fecha: string; origen: string | null }[]> {
  return db.getAllAsync('SELECT id, fecha, origen FROM aperturas WHERE cotizacion_id = ? ORDER BY fecha', id);
}

async function siguienteNumero(db: SQLiteDatabase, tabla: 'cotizaciones' | 'pagos'): Promise<number> {
  return ((await db.getFirstAsync<{ n: number | null }>(`SELECT MAX(numero) AS n FROM ${tabla}`))?.n ?? 0) + 1;
}

export type DatosCotizacion = { clienteId: number; concepto: string; vigenciaDias: number; descuento: number; notas: string | null; partidas: Partida[]; fecha?: string };

async function escribirPartidas(db: SQLiteDatabase, id: number, partidas: Partida[]) {
  await db.runAsync('DELETE FROM items WHERE cotizacion_id = ?', id);
  let orden = 0;
  for (const p of partidas) {
    await db.runAsync(
      'INSERT INTO items (cotizacion_id, tipo, descripcion, cantidad, precio, unidad, catalogo_id, orden) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      id, p.tipo, p.descripcion.trim(), p.cantidad, p.precio, p.unidad ?? null, p.catalogo_id ?? null, orden++,
    );
  }
}

/** Crea la cotización con sus partidas en una sola transacción. El token del enlace se genera aparte. */
export async function crearCotizacion(db: SQLiteDatabase, d: DatosCotizacion, token: string, usuario: string | null): Promise<number> {
  let id = 0;
  await db.withTransactionAsync(async () => {
    const numero = await siguienteNumero(db, 'cotizaciones');
    const ahora = new Date().toISOString();
    const r = await db.runAsync(
      'INSERT INTO cotizaciones (cliente_id, concepto, fecha, estado, numero, vigencia_dias, descuento, notas, token, creado_por, actualizado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      d.clienteId, d.concepto.trim(), d.fecha ?? hoyISO(), 'pendiente', numero, d.vigenciaDias, d.descuento, d.notas, token, usuario, ahora,
    );
    id = r.lastInsertRowId;
    await escribirPartidas(db, id, d.partidas);
  });
  return id;
}

/** Edita una cotización que todavía espera respuesta (las aceptadas quedan fijas). */
export async function editarCotizacion(db: SQLiteDatabase, id: number, d: DatosCotizacion): Promise<void> {
  await db.withTransactionAsync(async () => {
    const actual = await db.getFirstAsync<{ estado: string }>('SELECT estado FROM cotizaciones WHERE id = ?', id);
    if (!actual) throw new Error('La cotización ya no existe');
    if (actual.estado !== 'pendiente') throw new Error('Solo se editan cotizaciones que esperan respuesta');
    await db.runAsync(
      'UPDATE cotizaciones SET cliente_id = ?, concepto = ?, vigencia_dias = ?, descuento = ?, notas = ?, actualizado_en = ? WHERE id = ?',
      d.clienteId, d.concepto.trim(), d.vigenciaDias, d.descuento, d.notas, new Date().toISOString(), id,
    );
    await escribirPartidas(db, id, d.partidas);
  });
}

/** Borra la cotización y, por la clave foránea, sus partidas, aperturas y pagos. */
export async function borrarCotizacion(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM cotizaciones WHERE id = ?', id);
}

/** Copia la cotización como una nueva que espera respuesta, con la fecha de hoy. */
export async function duplicarCotizacion(db: SQLiteDatabase, id: number, token: string, usuario: string | null): Promise<number> {
  const c = await obtenerCotizacion(db, id);
  if (!c) throw new Error('La cotización ya no existe');
  const partidas = await listarItems(db, id);
  return crearCotizacion(db, { clienteId: c.cliente_id, concepto: c.concepto, vigenciaDias: c.vigencia_dias, descuento: c.descuento, notas: c.notas, partidas }, token, usuario);
}

/** HU-03 / RP-03: aprueba con nombre y fecha; vuelve a validar dentro de la transacción. */
export async function aprobarCotizacion(db: SQLiteDatabase, id: number, nombre: string, firma: string | null, hoy = hoyISO()): Promise<void> {
  const error = validarNombreAprobacion(nombre);
  if (error) throw new Error(error);
  await db.withTransactionAsync(async () => {
    const c = await db.getFirstAsync<{ estado: string; fecha: string; vigencia_dias: number }>('SELECT estado, fecha, vigencia_dias FROM cotizaciones WHERE id = ?', id);
    if (!c) throw new Error('La cotización ya no existe');
    const r = puedeResponder(c, hoy);
    if (!r.ok) throw new Error(r.motivo);
    await db.runAsync(
      "UPDATE cotizaciones SET estado = 'aprobada', aprobada_en = ?, aprobada_por = ?, firma = ?, actualizado_en = ? WHERE id = ? AND estado = 'pendiente'",
      new Date().toISOString(), nombre.trim(), firma, new Date().toISOString(), id,
    );
  });
}

export async function rechazarCotizacion(db: SQLiteDatabase, id: number, motivo: string | null, hoy = hoyISO()): Promise<void> {
  await db.withTransactionAsync(async () => {
    const c = await db.getFirstAsync<{ estado: string; fecha: string; vigencia_dias: number }>('SELECT estado, fecha, vigencia_dias FROM cotizaciones WHERE id = ?', id);
    if (!c) throw new Error('La cotización ya no existe');
    const r = puedeResponder(c, hoy);
    if (!r.ok) throw new Error(r.motivo);
    await db.runAsync("UPDATE cotizaciones SET estado = 'rechazada', rechazada_en = ?, motivo_rechazo = ?, actualizado_en = ? WHERE id = ?", new Date().toISOString(), motivo?.trim() || null, new Date().toISOString(), id);
  });
}

/** Avanza el trabajo aceptado: en trabajo (guarda el inicio) o terminado (guarda el fin). */
export async function avanzarTrabajo(db: SQLiteDatabase, id: number, estado: 'en_trabajo' | 'terminada'): Promise<void> {
  const columna = estado === 'en_trabajo' ? 'trabajo_inicio' : 'trabajo_fin';
  const desde = estado === 'en_trabajo' ? 'aprobada' : 'en_trabajo';
  const r = await db.runAsync(`UPDATE cotizaciones SET estado = ?, ${columna} = ?, actualizado_en = ? WHERE id = ? AND estado = ?`, estado, new Date().toISOString(), new Date().toISOString(), id, desde);
  if (r.changes === 0) throw new Error('El trabajo ya cambió de estado');
  await recalcularEstado(db, id);
}

/** Vuelve a poner «cobrada» o la saca de ese estado según el saldo (después de cada pago). */
export async function recalcularEstado(db: SQLiteDatabase, id: number): Promise<void> {
  const c = await obtenerCotizacion(db, id);
  if (!c) return;
  const nuevo = estadoTrasPagos(c.estado, saldoCotizacion(c), c.trabajo_fin, c.trabajo_inicio);
  if (nuevo !== c.estado) await db.runAsync('UPDATE cotizaciones SET estado = ?, actualizado_en = ? WHERE id = ?', nuevo, new Date().toISOString(), id);
}

/** HU-04 / RP-04: guarda la apertura y dice si hay que avisar (solo la primera). */
export async function registrarApertura(db: SQLiteDatabase, id: number, origen: string): Promise<{ avisar: boolean }> {
  let avisar = false;
  await db.withTransactionAsync(async () => {
    const c = await db.getFirstAsync<{ vista_avisada: number; n: number }>('SELECT vista_avisada, (SELECT COUNT(*) FROM aperturas WHERE cotizacion_id = ?) AS n FROM cotizaciones WHERE id = ?', id, id);
    if (!c) return;
    await db.runAsync('INSERT INTO aperturas (cotizacion_id, fecha, origen) VALUES (?, ?, ?)', id, new Date().toISOString(), origen);
    if (c.n === 0 && !c.vista_avisada) {
      avisar = true;
      await db.runAsync('UPDATE cotizaciones SET vista_avisada = 1 WHERE id = ?', id);
    }
  });
  return { avisar };
}

/** HU-05: guarda cuándo se le escribió al cliente por última vez. */
export async function marcarContacto(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('UPDATE cotizaciones SET ultimo_contacto = ? WHERE id = ?', new Date().toISOString(), id);
}

/** HU-06 / RP-06: registra el pago validando el saldo dentro de la transacción. */
export async function registrarPago(db: SQLiteDatabase, id: number, d: { monto: number; medio: string; nota: string | null; fecha: string; hora: string; usuario: string | null }): Promise<number> {
  let pagoId = 0;
  await db.withTransactionAsync(async () => {
    const c = await obtenerCotizacion(db, id);
    if (!c) throw new Error('La cotización ya no existe');
    if (!['aprobada', 'en_trabajo', 'terminada'].includes(c.estado)) throw new Error('Solo se cobran cotizaciones aceptadas');
    if (d.monto <= 0 || d.monto > saldoCotizacion(c) + 0.001) throw new Error('No se acepta un pago mayor al saldo.');
    const numero = await siguienteNumero(db, 'pagos');
    const r = await db.runAsync('INSERT INTO pagos (cotizacion_id, monto, fecha, hora, medio, nota, numero, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', id, d.monto, d.fecha, d.hora, d.medio, d.nota, numero, d.usuario);
    pagoId = r.lastInsertRowId;
    await recalcularEstado(db, id);
  });
  return pagoId;
}

/** Borra un pago (deshacer) y recalcula el estado. */
export async function borrarPago(db: SQLiteDatabase, cotizacionId: number, pagoId: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM pagos WHERE id = ? AND cotizacion_id = ?', pagoId, cotizacionId);
    await recalcularEstado(db, cotizacionId);
  });
}
