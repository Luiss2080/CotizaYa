import type { Ionicons } from '@expo/vector-icons';

import { ESTADOS, type EstadoVisible } from '../lib/cotizacion';
import { Insignia } from './ui';

const TONO: Record<EstadoVisible, 'marca' | 'exito' | 'peligro' | 'neutro' | 'deuda' | 'aviso' | 'oscuro'> = {
  pendiente: 'aviso',
  aprobada: 'marca',
  en_trabajo: 'oscuro',
  terminada: 'deuda',
  cobrada: 'exito',
  rechazada: 'peligro',
  vencida: 'neutro',
};

/** Estado de la cotización en píldora (Esperando, Aceptada, En trabajo, Terminada, Cobrada…). */
export function InsigniaEstado({ estado }: { estado: EstadoVisible }) {
  const e = ESTADOS.find((x) => x.valor === estado) ?? ESTADOS[0];
  return <Insignia texto={e.texto} tono={TONO[estado]} icono={e.icono as keyof typeof Ionicons.glyphMap} />;
}
