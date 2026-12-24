import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { saldoCotizacion, totalDe, type Cotizacion } from '../db/cotizaciones';
import { estadoVisible, numeroCotizacion } from '../lib/cotizacion';
import { fechaAmigable } from '../lib/fechas';
import { formatearMonto } from '../lib/format';
import { usePaleta } from '../ui/paleta';
import { InsigniaEstado } from './InsigniaEstado';
import { Text } from './Texto';
import { Avatar, Pulsa } from './ui';

type Props = { c: Cotizacion; hoy: string; onPress: () => void; onLongPress?: () => void; oculto?: boolean; sinCliente?: boolean; sinEstado?: boolean };

/** Fila de una cotización: cliente, trabajo, número y fecha, total, estado y la marca «Vista» (HU-04). */
export function FilaCotizacion({ c, hoy, onPress, onLongPress, oculto, sinCliente, sinEstado }: Props) {
  const pal = usePaleta();
  const estado = estadoVisible(c, hoy);
  const total = totalDe(c);
  const saldo = saldoCotizacion(c);
  const conSaldo = ['aprobada', 'en_trabajo', 'terminada'].includes(c.estado) && saldo > 0;
  const vista = c.aperturas > 0 && c.estado === 'pendiente';
  const monto = (n: number) => (oculto ? 'Bs •••' : formatearMonto(n));
  return (
    <Pulsa
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityLabel={`${numeroCotizacion(c.numero)}, ${c.cliente}, ${c.concepto}, ${formatearMonto(total)}${vista ? ', vista por el cliente' : ''}`}
      className="min-h-[72px] flex-row items-center gap-m py-s"
    >
      {sinCliente ? (
        <View className="h-11 w-11 items-center justify-center rounded-icono bg-marca-suave">
          <Ionicons name="document-text" size={21} color={pal.acento} />
        </View>
      ) : (
        <Avatar nombre={c.cliente} />
      )}
      <View className="flex-1 gap-[2px]">
        <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
          {sinCliente ? c.concepto : c.cliente}
        </Text>
        {sinCliente ? null : (
          <Text className="text-[13px] text-tinta" numberOfLines={1}>
            {c.concepto}
          </Text>
        )}
        <Text className="text-[12px] text-gris" numberOfLines={1}>
          {numeroCotizacion(c.numero)} · {fechaAmigable(c.fecha, hoy)}
        </Text>
        <View className="mt-[2px] flex-row flex-wrap items-center gap-xs">
          {sinEstado ? null : <InsigniaEstado estado={estado} />}
          {vista ? (
            <View className="flex-row items-center gap-[3px]" accessibilityElementsHidden>
              <Ionicons name="eye" size={13} color={pal.acento} />
              <Text className="font-negrita text-[11.5px] text-acento">Vista</Text>
            </View>
          ) : null}
        </View>
      </View>
      <View className="items-end gap-[2px]">
        <Text className="font-extra text-[15px] text-tinta">{monto(total)}</Text>
        {conSaldo ? <Text className="font-negrita text-[11.5px] text-deuda dark:text-deuda-claro">Saldo {monto(saldo)}</Text> : null}
      </View>
    </Pulsa>
  );
}
