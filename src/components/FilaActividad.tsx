import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { Actividad } from '../db/listados';
import { fechaAmigable } from '../lib/fechas';
import { formatearMonto } from '../lib/format';
import { usePaleta, type Paleta } from '../ui/paleta';
import { Text } from './Texto';
import { Pulsa } from './ui';

const ESTILO = (pal: Paleta): Record<Actividad['tipo'], { icono: keyof typeof Ionicons.glyphMap; color: string; fondo: string; texto: string }> => ({
  cotizacion: { icono: 'document-text', color: pal.acento, fondo: pal.marcaSuave, texto: 'Nueva cotización' },
  pago: { icono: 'cash', color: pal.exito, fondo: pal.exitoSuave, texto: 'Pago recibido' },
  aprobada: { icono: 'checkmark-done', color: pal.acento, fondo: pal.marcaSuave, texto: 'Aprobada' },
  apertura: { icono: 'eye', color: pal.aviso, fondo: pal.avisoSuave, texto: 'La vio el cliente' },
});

/** Fila de la actividad del Inicio: cotización creada, pago, aprobación o apertura del cliente. */
export function FilaActividad({ a, hoy, oculto, onPress }: { a: Actividad; hoy: string; oculto?: boolean; onPress: () => void }) {
  const pal = usePaleta();
  const e = ESTILO(pal)[a.tipo];
  const hora = a.fecha.length > 10 ? a.fecha.slice(11, 16) : '';
  return (
    <Pulsa onPress={onPress} accessibilityLabel={`${e.texto}: ${a.titulo}, ${a.detalle}`} className="min-h-[60px] flex-row items-center gap-m py-s">
      <View className="h-11 w-11 items-center justify-center rounded-icono" style={{ backgroundColor: e.fondo }}>
        <Ionicons name={e.icono} size={20} color={e.color} />
      </View>
      <View className="flex-1">
        <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
          {e.texto} · {a.titulo}
        </Text>
        <Text className="mt-px text-[12.5px] text-gris" numberOfLines={1}>
          {a.detalle} · {fechaAmigable(a.fecha.slice(0, 10), hoy)}
          {hora && hora !== '00:00' ? ` ${hora}` : ''}
        </Text>
      </View>
      {a.monto != null ? <Text className="font-extra text-[14.5px] text-exito dark:text-exito-claro">{oculto ? 'Bs •••' : formatearMonto(a.monto)}</Text> : null}
    </Pulsa>
  );
}
