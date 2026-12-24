/** Avisos del negocio (notificaciones dentro de la app): se calculan con los datos, sin servidor. */
import { diasSinRespuesta, estadoVisible, numeroCotizacion, venceEl } from './cotizacion';
import { diasEntre, fechaCorta } from './fechas';
import { formatearMonto } from './format';

export type TipoAviso = 'vista' | 'por_vencer' | 'sin_respuesta' | 'saldo';

export type Aviso = {
  /** Cambia si cambia la situación: así un aviso leído vuelve si el caso empeora. */
  clave: string;
  tipo: TipoAviso;
  titulo: string;
  detalle: string;
  cotizacionId: number;
  /** Más alto = más urgente (para ordenar). */
  peso: number;
};

export type CotizacionAviso = {
  id: number;
  numero: number;
  cliente: string;
  concepto: string;
  fecha: string;
  estado: string;
  vigencia_dias: number;
  ultimo_contacto: string | null;
  primera_apertura: string | null;
  total: number;
  saldo: number;
  trabajo_fin: string | null;
};

export type OpcionesAvisos = { diasSinRespuesta: number; avisarVencer: boolean; avisarSaldo: boolean };

export function generarAvisos(lista: CotizacionAviso[], hoy: string, o: OpcionesAvisos): Aviso[] {
  const avisos: Aviso[] = [];
  for (const c of lista) {
    const num = numeroCotizacion(c.numero);
    const visible = estadoVisible(c, hoy);
    // RP-04: una sola clave por cotización: varias aperturas no repiten el aviso.
    if (c.primera_apertura && c.estado === 'pendiente') {
      avisos.push({
        clave: `vista:${c.id}`,
        tipo: 'vista',
        titulo: `${c.cliente} vio la cotización ${num}`,
        detalle: `La abrió por primera vez el ${fechaCorta(c.primera_apertura)} a las ${c.primera_apertura.slice(11, 16)}. Buen momento para escribirle.`,
        cotizacionId: c.id,
        peso: 400 - Math.min(diasEntre(c.primera_apertura.slice(0, 10), hoy), 99),
      });
    }
    if (visible === 'pendiente') {
      const quedan = diasEntre(hoy, venceEl(c.fecha, c.vigencia_dias));
      if (o.avisarVencer && quedan <= 3) {
        avisos.push({
          clave: `vence:${c.id}:${venceEl(c.fecha, c.vigencia_dias)}`,
          tipo: 'por_vencer',
          titulo: quedan === 0 ? `La cotización ${num} vence hoy` : `La cotización ${num} vence en ${quedan} ${quedan === 1 ? 'día' : 'días'}`,
          detalle: `${c.cliente} · ${c.concepto} · ${formatearMonto(c.total)}.`,
          cotizacionId: c.id,
          peso: 300 - quedan,
        });
      }
      const dias = diasSinRespuesta(c, hoy);
      if (dias >= o.diasSinRespuesta) {
        avisos.push({
          clave: `espera:${c.id}:${c.ultimo_contacto ?? c.fecha}`,
          tipo: 'sin_respuesta',
          titulo: `${c.cliente} no responde hace ${dias} días`,
          detalle: `Cotización ${num} por ${formatearMonto(c.total)}. Escríbele desde Seguimiento.`,
          cotizacionId: c.id,
          peso: 200 + dias,
        });
      }
    }
    if (o.avisarSaldo && c.estado === 'terminada' && c.saldo > 0) {
      avisos.push({
        clave: `saldo:${c.id}:${c.saldo}`,
        tipo: 'saldo',
        titulo: `Falta cobrar ${formatearMonto(c.saldo)} a ${c.cliente}`,
        detalle: `El trabajo «${c.concepto}» está terminado.`,
        cotizacionId: c.id,
        peso: 250,
      });
    }
  }
  return avisos.sort((a, b) => b.peso - a.peso);
}
