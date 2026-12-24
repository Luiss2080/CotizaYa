import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { FilaCotizacion } from '../src/components/FilaCotizacion';
import { Text } from '../src/components/Texto';
import { useWhatsApp } from '../src/components/useWhatsApp';
import { Aparece, Aviso, BotonDegradado, Cargando, EncabezadoApp, Hoja, Insignia, Pantalla, Separador } from '../src/components/ui';
import { totalDe, type Cotizacion } from '../src/db/cotizaciones';
import { listarSeguimiento } from '../src/db/listados';
import { diasSinRespuesta, estadoVisible, ordenarSeguimiento } from '../src/lib/cotizacion';
import { fechaAmigable } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { usePreferencias } from '../src/ui/preferencias';

/** HU-05: cotizaciones sin respuesta, la más antigua primero; las aprobadas o rechazadas salen (RP-05). */
export default function Seguimiento() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { esTablet } = useDiseno();
  const preferencias = usePreferencias();
  const [lista, setLista] = useState<Cotizacion[] | null>(null);
  const [error, setError] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    try {
      setLista(ordenarSeguimiento(await listarSeguimiento(db)));
      setError(false);
    } catch {
      setError(true);
    }
  }, [db]);
  const whatsapp = useWhatsApp(() => void cargar());

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const vigentes = (lista ?? []).filter((c) => estadoVisible(c, hoy) === 'pendiente');
  const vencidas = (lista ?? []).filter((c) => estadoVisible(c, hoy) === 'vencida');
  const limite = preferencias.diasSinRespuesta;
  const monto = vigentes.reduce((s, c) => s + totalDe(c), 0);

  const encabezado = (
    <EncabezadoApp titulo="Seguimiento" subtitulo={lista ? (vigentes.length ? `${vigentes.length} esperando respuesta · ${formatearMonto(monto)}` : 'Nadie te debe una respuesta') : 'Cotizaciones sin respuesta'} />
  );

  function Tarjeta({ c }: { c: Cotizacion }) {
    const dias = diasSinRespuesta(c, hoy);
    const vencida = estadoVisible(c, hoy) === 'vencida';
    return (
      <View className="gap-s py-xs">
        <FilaCotizacion c={c} hoy={hoy} sinEstado={!vencida} onPress={() => router.push(`/cotizacion/${c.id}`)} />
        <View className="flex-row flex-wrap items-center gap-s pl-14">
          <Insignia texto={dias === 0 ? 'Contactado hoy' : `${dias} ${dias === 1 ? 'día' : 'días'} sin respuesta`} tono={dias >= limite ? 'deuda' : 'neutro'} icono="time-outline" />
          {c.ultimo_contacto ? <Text className="text-[12px] text-gris">Último mensaje {fechaAmigable(c.ultimo_contacto.slice(0, 10), hoy).toLowerCase()}</Text> : null}
        </View>
        {!vencida ? (
          <View className="flex-row gap-s pl-14">
            <BotonDegradado texto={c.ultimo_contacto ? 'Insistir' : 'Enviar'} icono="logo-whatsapp" variante={dias >= limite ? 'marca' : 'contorno'} className="h-[46px] flex-1" onPress={() => void whatsapp.enviar(c, c.ultimo_contacto ? 'insistir' : 'envio')} />
          </View>
        ) : null}
      </View>
    );
  }

  const grupo = (titulo: string, filas: Cotizacion[], indice: number) =>
    filas.length ? (
      <Aparece indice={indice} className="gap-s">
        <Text className="px-xs font-extra text-[14px] text-tinta">{titulo}</Text>
        <Hoja relleno={14} className={esTablet ? 'flex-row flex-wrap' : ''}>
          {filas.map((c, i) => (
            <View key={c.id} className={esTablet ? 'w-1/2 px-s' : ''}>
              {i > 0 && !(esTablet && i < 2) ? <Separador /> : null}
              <Tarjeta c={c} />
            </View>
          ))}
        </Hoja>
      </Aparece>
    ) : null;

  return (
    <Pantalla
      encabezado={encabezado}
      barra="seguimiento"
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={async () => {
            setRefrescando(true);
            await cargar();
            setRefrescando(false);
          }}
          tintColor={pal.acento}
        />
      }
    >
      {error ? (
        <Aviso titulo="No se pudo leer el seguimiento" icono="cloud-offline-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !lista ? (
        <Cargando filas={4} />
      ) : lista.length === 0 ? (
        <Aviso titulo="Todo respondido" mensaje="Cuando envíes una cotización, aquí verás si el cliente todavía no contestó." imagen={imagenes.vacios.seguimiento} accion="Nueva cotización" iconoAccion="add-circle" onAccion={() => router.push('/cotizacion')} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={16} className="flex-row items-center gap-m">
              <Text className="flex-1 text-[13.5px] text-gris">
                Ordenadas de la más antigua a la más reciente. Se marcan en naranja las que pasan {limite} días sin respuesta; cambia el plazo en Preferencias.
              </Text>
            </Hoja>
          </Aparece>
          {grupo('Esperando respuesta', vigentes, 1)}
          {grupo('Vencidas sin respuesta', vencidas, 2)}
        </>
      )}
    </Pantalla>
  );
}
