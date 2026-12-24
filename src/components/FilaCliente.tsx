import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import type { ClienteResumen } from '../db/clientes';
import { diasEntre, hace } from '../lib/fechas';
import { formatearMonto } from '../lib/format';
import { mostrarTelefono } from '../lib/mensajes';
import { usePaleta } from '../ui/paleta';
import { Text } from './Texto';
import { Avatar, Pulsa } from './ui';

/** Un cliente en la lista: cotizaciones, aceptadas, lo cotizado y lo que falta cobrar. */
export function FilaCliente({ c, hoy, onMenu }: { c: ClienteResumen; hoy: string; onMenu?: () => void }) {
  const pal = usePaleta();
  const detalle = c.cotizaciones
    ? `${c.cotizaciones} ${c.cotizaciones === 1 ? 'cotización' : 'cotizaciones'} · ${c.aceptadas} ${c.aceptadas === 1 ? 'aceptada' : 'aceptadas'}${c.ultima ? ` · última ${hace(diasEntre(c.ultima, hoy))}` : ''}`
    : c.telefono
      ? mostrarTelefono(c.telefono)
      : 'Sin cotizaciones';
  return (
    <Pulsa
      onPress={() => router.push(`/cliente/${c.id}`)}
      onLongPress={onMenu}
      accessibilityHint={onMenu ? 'Mantén presionado para ver más opciones' : undefined}
      accessibilityLabel={`${c.nombre}${c.porCobrar > 0 ? `, por cobrar ${formatearMonto(c.porCobrar)}` : ''}`}
      className="min-h-[64px] flex-row items-center gap-m py-m"
    >
      <Avatar nombre={c.nombre} />
      <View className="flex-1 gap-[3px]">
        <View className="flex-row items-center gap-s">
          <Text className="shrink font-extra text-[15.5px] text-tinta" numberOfLines={1}>
            {c.nombre}
          </Text>
          {c.favorito ? <Ionicons name="star" size={15} color={pal.aviso} accessibilityLabel="Favorito" /> : null}
        </View>
        <Text className="text-[12.5px] text-gris" numberOfLines={1}>
          {detalle}
        </Text>
      </View>
      <View className="items-end">
        {c.porCobrar > 0 ? (
          <>
            <Text className="font-extra text-[15px] text-deuda dark:text-deuda-claro">{formatearMonto(c.porCobrar)}</Text>
            <Text className="text-[11.5px] text-gris">por cobrar</Text>
          </>
        ) : c.cotizado > 0 ? (
          <Text className="font-negrita text-[13.5px] text-gris">{formatearMonto(c.cotizado)}</Text>
        ) : null}
      </View>
    </Pulsa>
  );
}
