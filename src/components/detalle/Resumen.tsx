import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import { saldoCotizacion, totalDe, type Cotizacion } from '../../db/cotizaciones';
import { diasEntre, fechaCorta } from '../../lib/fechas';
import { estadoVisible, numeroCotizacion, venceEl } from '../../lib/cotizacion';
import { mostrarTelefono } from '../../lib/mensajes';
import { diaLocal } from '../../lib/format';
import { usePaleta } from '../../ui/paleta';
import { InsigniaEstado } from '../InsigniaEstado';
import { Text } from '../Texto';
import { Avatar, ContadorMonto, Hoja, Pulsa } from '../ui';

/** Hoja principal del detalle: número, estado, cliente, vigencia, «Vista» (HU-04), total y saldo. */
export function Resumen({ c, hoy }: { c: Cotizacion; hoy: string }) {
  const pal = usePaleta();
  const estado = estadoVisible(c, hoy);
  const vence = venceEl(c.fecha, c.vigencia_dias);
  const quedan = diasEntre(hoy, vence);
  const aceptada = ['aprobada', 'en_trabajo', 'terminada', 'cobrada'].includes(c.estado);
  return (
    <Hoja relleno={20} curva className="gap-m">
      <View className="flex-row items-center justify-between gap-s">
        <Text className="font-extra text-[14px] tracking-[0.5px] text-acento">{numeroCotizacion(c.numero)}</Text>
        <InsigniaEstado estado={estado} />
      </View>
      <Text className="font-extra text-[21px] leading-[27px] text-tinta">{c.concepto}</Text>
      <Pulsa onPress={() => router.push(`/cliente/${c.cliente_id}`)} accessibilityLabel={`Cliente ${c.cliente}`} className="flex-row items-center gap-m rounded-pildora bg-fondo p-s pr-l">
        <Avatar nombre={c.cliente} tamano={40} />
        <View className="flex-1">
          <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
            {c.cliente}
          </Text>
          <Text className="text-[12.5px] text-gris">{c.telefono ? mostrarTelefono(c.telefono) : 'Sin celular'}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={pal.gris} />
      </Pulsa>
      <View className="flex-row flex-wrap gap-x-l gap-y-xs">
        <Dato icono="calendar-outline" texto={`Del ${fechaCorta(c.fecha)}`} />
        {c.estado === 'pendiente' ? <Dato icono="hourglass-outline" texto={quedan >= 0 ? `Vence el ${fechaCorta(vence)} (${quedan === 0 ? 'hoy' : `${quedan} d`})` : `Venció el ${fechaCorta(vence)}`} alerta={quedan <= 3} /> : null}
        {c.aprobada_en ? <Dato icono="checkmark-done-outline" texto={`Aprobada por ${c.aprobada_por} el ${fechaCorta(diaLocal(c.aprobada_en))}`} /> : null}
        {c.rechazada_en ? <Dato icono="close-circle-outline" texto={`Rechazada el ${fechaCorta(diaLocal(c.rechazada_en))}${c.motivo_rechazo ? `: ${c.motivo_rechazo}` : ''}`} /> : null}
      </View>
      {c.primera_apertura ? (
        <View className="flex-row items-center gap-s rounded-campo bg-marca-suave p-m" accessible>
          <Ionicons name="eye" size={20} color={pal.acento} />
          <Text className="flex-1 text-[13.5px] text-tinta">
            <Text className="font-extra text-tinta">Vista</Text> por primera vez el {fechaCorta(c.primera_apertura)} a las {c.primera_apertura.slice(11, 16)}
            {c.aperturas > 1 ? ` · ${c.aperturas} aperturas` : ''}
          </Text>
        </View>
      ) : c.estado === 'pendiente' ? (
        <Text className="text-[12.5px] text-gris">Todavía no la abrió desde la página de la cotización.</Text>
      ) : null}
      <View className="flex-row items-end justify-between gap-m">
        <View className="flex-1">
          <Text className="text-[13px] text-gris">Total</Text>
          <ContadorMonto valor={totalDe(c)} className="font-extra text-[32px] tracking-[-0.5px] text-tinta" numberOfLines={1} adjustsFontSizeToFit />
        </View>
        {aceptada ? (
          <View className="items-end">
            <Text className="text-[13px] text-gris">Saldo</Text>
            <ContadorMonto valor={saldoCotizacion(c)} className={`font-extra text-[20px] ${saldoCotizacion(c) > 0 ? 'text-deuda dark:text-deuda-claro' : 'text-exito dark:text-exito-claro'}`} />
          </View>
        ) : null}
      </View>
    </Hoja>
  );
}

function Dato({ icono, texto, alerta }: { icono: keyof typeof Ionicons.glyphMap; texto: string; alerta?: boolean }) {
  const pal = usePaleta();
  return (
    <View className="flex-row items-center gap-[5px]">
      <Ionicons name={icono} size={15} color={alerta ? pal.deuda : pal.gris} />
      <Text className={`text-[13px] ${alerta ? 'font-negrita text-deuda dark:text-deuda-claro' : 'text-gris'}`}>{texto}</Text>
    </View>
  );
}
