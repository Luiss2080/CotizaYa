import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { colores } from '../../theme';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';

const PASOS = [
  { estado: 'pendiente', texto: 'Enviada', icono: 'paper-plane' },
  { estado: 'aprobada', texto: 'Aceptada', icono: 'checkmark' },
  { estado: 'en_trabajo', texto: 'En trabajo', icono: 'construct' },
  { estado: 'terminada', texto: 'Terminada', icono: 'flag' },
  { estado: 'cobrada', texto: 'Cobrada', icono: 'wallet' },
] as const;

/** Línea de avance de la cotización hasta el cobro (como el seguimiento de CrucePass). */
export function Progreso({ estado }: { estado: string }) {
  const pal = usePaleta();
  const rechazada = estado === 'rechazada';
  // Cobrada sin pasar por «terminada» (pagó todo antes): igual se marcan los pasos anteriores.
  const actual = rechazada ? 0 : Math.max(0, PASOS.findIndex((p) => p.estado === estado));
  return (
    <View className="flex-row items-start" accessible accessibilityLabel={rechazada ? 'Cotización rechazada' : `Paso ${actual + 1} de 5: ${PASOS[actual].texto}`}>
      {PASOS.map((p, i) => {
        const hecho = !rechazada && i <= actual;
        return (
          <View key={p.estado} className="flex-1 items-center gap-xs">
            <View className="w-full flex-row items-center">
              <View className={`h-[3px] flex-1 ${i === 0 ? 'opacity-0' : hecho ? 'bg-marca' : 'bg-linea'}`} />
              <View className={`h-9 w-9 items-center justify-center rounded-pildora ${hecho ? 'bg-marca' : 'bg-fondo'}`}>
                <Ionicons name={p.icono} size={17} color={hecho ? colores.blanco : pal.gris} />
              </View>
              <View className={`h-[3px] flex-1 ${i === PASOS.length - 1 ? 'opacity-0' : !rechazada && i < actual ? 'bg-marca' : 'bg-linea'}`} />
            </View>
            <Text className={`text-center text-[11.5px] ${i === actual && !rechazada ? 'font-extra text-acento' : 'text-gris'}`} numberOfLines={1}>
              {p.texto}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
