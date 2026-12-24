import type { Aviso } from './avisos';

/** Horas posibles para el aviso diario local. */
export const HORAS_AVISO = [8, 13, 19] as const;
export type HoraAviso = (typeof HORAS_AVISO)[number];

/** Texto del aviso diario según lo pendiente (sin nombres: se ve en la pantalla bloqueada). */
export function textoAvisoDiario(avisos: Pick<Aviso, 'tipo'>[]): { titulo: string; cuerpo: string } {
  const contar = (t: Aviso['tipo']) => avisos.filter((a) => a.tipo === t).length;
  const vistas = contar('vista');
  const vencer = contar('por_vencer');
  const espera = contar('sin_respuesta');
  const saldo = contar('saldo');
  const partes: string[] = [];
  if (vistas) partes.push(`${vistas} ${vistas === 1 ? 'cotización vista' : 'cotizaciones vistas'}`);
  if (vencer) partes.push(`${vencer} por vencer`);
  if (espera) partes.push(`${espera} sin respuesta`);
  if (saldo) partes.push(`${saldo} ${saldo === 1 ? 'trabajo por cobrar' : 'trabajos por cobrar'}`);
  if (!partes.length) return { titulo: 'Todo al día', cuerpo: 'Abre CotizaYa para armar las cotizaciones de hoy.' };
  const lista = partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}` : partes[0];
  return { titulo: 'Para hoy', cuerpo: `Tienes ${lista}. Toca para ver los avisos.` };
}

/** Lee la hora guardada; cualquier otro valor vuelve a las 19. */
export function leerHoraAviso(texto: string | undefined): HoraAviso {
  const n = Number(texto);
  return (HORAS_AVISO as readonly number[]).includes(n) ? (n as HoraAviso) : 19;
}
