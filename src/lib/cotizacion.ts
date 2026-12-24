/**
 * Reglas de la cotización (sin base de datos, con pruebas): totales calculados desde las partidas
 * (RB-05), copia del catálogo sin enlazar el precio (RP-01), vigencia y aprobación (RP-03),
 * aperturas sin avisos repetidos (RP-04), seguimiento (RP-05) y pagos sin pasar del saldo (RP-06).
 */
import { diasEntre, sumarDias } from './fechas';
import { formatearMonto, leerMonto, redondear } from './format';

export type Estado = 'pendiente' | 'aprobada' | 'en_trabajo' | 'terminada' | 'cobrada' | 'rechazada';
/** Estado que se muestra: el guardado más «vencida», que se calcula con la vigencia. */
export type EstadoVisible = Estado | 'vencida';

export const ESTADOS: { valor: EstadoVisible; texto: string; icono: string }[] = [
  { valor: 'pendiente', texto: 'Esperando respuesta', icono: 'time' },
  { valor: 'aprobada', texto: 'Aceptada', icono: 'checkmark-circle' },
  { valor: 'en_trabajo', texto: 'En trabajo', icono: 'construct' },
  { valor: 'terminada', texto: 'Terminada', icono: 'flag' },
  { valor: 'cobrada', texto: 'Cobrada', icono: 'wallet' },
  { valor: 'rechazada', texto: 'Rechazada', icono: 'close-circle' },
  { valor: 'vencida', texto: 'Vencida', icono: 'hourglass' },
];

export const textoEstado = (e: string) => ESTADOS.find((x) => x.valor === e)?.texto ?? 'Esperando respuesta';

export const MENSAJES = {
  rp01: 'Cambiar un precio del catálogo no altera cotizaciones ya guardadas.',
  rp02: 'Sin logo cargado el PDF igual se genera.',
  rp03: 'Un enlace vencido o ya respondido no se puede aprobar de nuevo.',
  rp04: 'Varias aperturas no generan avisos repetidos.',
  rp05: 'Una aprobada o rechazada sale de la lista.',
  rp06: 'No se acepta un pago mayor al saldo.',
} as const;

export type Partida = { tipo: string; descripcion: string; cantidad: number; precio: number; unidad?: string | null; catalogo_id?: number | null };

export type Totales = { materiales: number; manoObra: number; subtotal: number; descuento: number; total: number };

export const importePartida = (p: Pick<Partida, 'cantidad' | 'precio'>) => redondear(p.cantidad * p.precio);

/** RB-05: subtotales por tipo, descuento en porcentaje y total, siempre desde las partidas. */
export function calcularTotales(partidas: Pick<Partida, 'tipo' | 'cantidad' | 'precio'>[], descuentoPorc = 0): Totales {
  const suma = (tipo: string) => redondear(partidas.filter((p) => p.tipo === tipo).reduce((s, p) => s + importePartida(p), 0));
  const materiales = suma('material');
  const manoObra = suma('mano_obra');
  const subtotal = redondear(partidas.reduce((s, p) => s + importePartida(p), 0));
  const porc = Math.min(Math.max(descuentoPorc || 0, 0), 100);
  const descuento = redondear((subtotal * porc) / 100);
  return { materiales, manoObra, subtotal, descuento, total: redondear(subtotal - descuento) };
}

export type ItemCatalogo = { id: number; nombre: string; precio: number; unidad?: string | null; tipo: string };

/** RP-01: copia descripción, unidad y precio a la partida; cambiarlos después no toca el catálogo. */
export function partidaDesdeCatalogo(item: ItemCatalogo, cantidad = 1): Partida {
  return { tipo: item.tipo, descripcion: item.nombre, cantidad, precio: item.precio, unidad: item.unidad ?? null, catalogo_id: item.id };
}

/** Valida lo escrito en una partida y devuelve la partida lista o el error del campo. */
export function validarPartida(d: { tipo: string; descripcion: string; cantidad: string; precio: string; unidad?: string | null }): { partida: Partida } | { error: string; campo: 'descripcion' | 'cantidad' | 'precio' } {
  const descripcion = d.descripcion.trim();
  if (!descripcion) return { error: 'Completa este campo', campo: 'descripcion' };
  if (descripcion.length > 120) return { error: 'Usa como máximo 120 caracteres', campo: 'descripcion' };
  const cantidad = leerMonto(d.cantidad);
  if (!Number.isFinite(cantidad) || cantidad <= 0) return { error: 'Escribe una cantidad mayor a cero', campo: 'cantidad' };
  const precio = leerMonto(d.precio);
  if (!Number.isFinite(precio) || precio < 0) return { error: 'Escribe un precio válido (0 o más)', campo: 'precio' };
  return { partida: { tipo: d.tipo === 'mano_obra' ? 'mano_obra' : 'material', descripcion, cantidad: redondear(cantidad), precio: redondear(precio), unidad: d.unidad?.trim() || null } };
}

/** Valida la cabecera de la cotización antes de guardar (RB-01). */
export function validarCotizacion(d: { clienteId: number | null; concepto: string; vigencia: string; descuento: string; partidas: Partida[] }): { error: string; campo: 'cliente' | 'concepto' | 'vigencia' | 'descuento' | 'partidas' } | null {
  if (!d.clienteId) return { error: 'Elige o crea el cliente', campo: 'cliente' };
  const concepto = d.concepto.trim();
  if (!concepto) return { error: 'Completa este campo', campo: 'concepto' };
  if (concepto.length > 120) return { error: 'Usa como máximo 120 caracteres', campo: 'concepto' };
  const vigencia = Number(d.vigencia);
  if (!Number.isInteger(vigencia) || vigencia < 1 || vigencia > 180) return { error: 'Escribe de 1 a 180 días', campo: 'vigencia' };
  const desc = d.descuento.trim() ? leerMonto(d.descuento) : 0;
  if (!Number.isFinite(desc) || desc < 0 || desc > 100) return { error: 'Escribe un porcentaje de 0 a 100', campo: 'descuento' };
  if (!d.partidas.length) return { error: 'Agrega al menos una partida', campo: 'partidas' };
  return null;
}

/** Último día en que la cotización se puede aceptar. */
export const venceEl = (fecha: string, vigenciaDias: number) => sumarDias(fecha, vigenciaDias);

/** «vencida» si sigue esperando respuesta y ya pasó la vigencia. */
export function estadoVisible(c: { estado: string; fecha: string; vigencia_dias: number }, hoy: string): EstadoVisible {
  if (c.estado === 'pendiente' && diasEntre(venceEl(c.fecha, c.vigencia_dias), hoy) > 0) return 'vencida';
  return c.estado as Estado;
}

/** RP-03: solo se aprueba (o rechaza) una cotización que espera respuesta y sigue vigente. */
export function puedeResponder(c: { estado: string; fecha: string; vigencia_dias: number }, hoy: string): { ok: true } | { ok: false; motivo: string } {
  if (c.estado !== 'pendiente') return { ok: false, motivo: `${MENSAJES.rp03} Esta ya fue respondida.` };
  if (estadoVisible(c, hoy) === 'vencida') return { ok: false, motivo: `${MENSAJES.rp03} Venció el ${venceEl(c.fecha, c.vigencia_dias).split('-').reverse().join('/')}.` };
  return { ok: true };
}

/** Nombre de quien aprueba: obligatorio, de 3 a 60 letras. */
export function validarNombreAprobacion(nombre: string): string | null {
  const n = nombre.trim();
  if (!n) return 'Escribe tu nombre para aprobar';
  if (n.length < 3) return 'Usa al menos 3 caracteres';
  if (n.length > 60) return 'Usa como máximo 60 caracteres';
  return null;
}

/** RP-04: solo la primera apertura genera aviso; las siguientes se cuentan sin avisar. */
export const debeAvisarApertura = (aperturasPrevias: number, yaAvisada: boolean) => aperturasPrevias === 0 && !yaAvisada;

/** RP-05: en seguimiento solo quedan las que esperan respuesta (vigentes o vencidas). */
export const enSeguimiento = (estado: string) => estado === 'pendiente';

/** Días sin novedad: desde el último contacto o, si no hubo, desde la fecha de la cotización. */
export const diasSinRespuesta = (c: { fecha: string; ultimo_contacto?: string | null }, hoy: string) => Math.max(0, diasEntre((c.ultimo_contacto ?? c.fecha).slice(0, 10), hoy));

/** HU-05: de la más antigua a la más nueva. */
export function ordenarSeguimiento<T extends { fecha: string; id: number; estado: string }>(lista: T[]): T[] {
  return lista.filter((c) => enSeguimiento(c.estado)).sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : a.id - b.id));
}

/** Saldo = total − pagos (RB-05). */
export const saldoDe = (total: number, pagos: { monto: number }[]) => redondear(total - pagos.reduce((s, p) => s + p.monto, 0));

/** RP-06: el pago tiene que ser mayor a cero y no puede pasar del saldo. */
export function validarPago(texto: string, saldo: number, estado: string): { monto: number } | { error: string } {
  if (!['aprobada', 'en_trabajo', 'terminada'].includes(estado)) return { error: 'Solo se cobran cotizaciones aceptadas' };
  const monto = leerMonto(texto);
  if (!Number.isFinite(monto) || monto <= 0) return { error: 'Escribe un monto mayor a cero' };
  if (redondear(monto) > redondear(saldo)) return { error: `${MENSAJES.rp06} El saldo es ${formatearMonto(saldo)}.` };
  return { monto: redondear(monto) };
}

/** Estado después de cobrar o de borrar un pago: «cobrada» cuando el saldo llega a cero. */
export function estadoTrasPagos(estado: string, saldo: number, trabajoFin: string | null, trabajoInicio: string | null = null): Estado {
  if (estado === 'cobrada' && saldo > 0) return trabajoFin ? 'terminada' : trabajoInicio ? 'en_trabajo' : 'aprobada';
  if (['aprobada', 'en_trabajo', 'terminada'].includes(estado) && saldo <= 0) return 'cobrada';
  return estado as Estado;
}

/** Pasos del trabajo aceptado: aceptada → en trabajo → terminada. */
export function siguientePaso(estado: string): { estado: Estado; texto: string } | null {
  if (estado === 'aprobada') return { estado: 'en_trabajo', texto: 'Empezar el trabajo' };
  if (estado === 'en_trabajo') return { estado: 'terminada', texto: 'Marcar como terminado' };
  return null;
}

/** COT-0012 */
export const numeroCotizacion = (n: number | null | undefined, prefijo = 'COT') => `${prefijo}-${String(n ?? 0).padStart(4, '0')}`;
/** REC-0003 */
export const numeroRecibo = (n: number | null | undefined) => `REC-${String(n ?? 0).padStart(4, '0')}`;

const ALFABETO = 'abcdefghijkmnpqrstuvwxyz23456789';

/** Token largo para el enlace (32 caracteres, ~160 bits). */
export function generarToken(aleatorio: (n: number) => Uint8Array): string {
  return Array.from(aleatorio(32), (b) => ALFABETO[b % ALFABETO.length]).join('');
}

export const MEDIOS = [
  { valor: 'efectivo', texto: 'Efectivo', icono: 'cash' },
  { valor: 'qr', texto: 'QR', icono: 'qr-code' },
  { valor: 'transferencia', texto: 'Transferencia', icono: 'swap-horizontal' },
  { valor: 'otro', texto: 'Otro', icono: 'ellipsis-horizontal-circle' },
] as const;

export const textoMedio = (m: string) => MEDIOS.find((x) => x.valor === m)?.texto ?? 'Otro';
