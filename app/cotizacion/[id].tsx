import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { VerFirma } from '../../src/components/Firma';
import { Text } from '../../src/components/Texto';
import { ListaPartidas } from '../../src/components/cotizacion/ListaPartidas';
import { Totales } from '../../src/components/cotizacion/Totales';
import { HojaRespuesta } from '../../src/components/detalle/HojaRespuesta';
import { ListaPagos } from '../../src/components/detalle/Pagos';
import { Progreso } from '../../src/components/detalle/Progreso';
import { Resumen } from '../../src/components/detalle/Resumen';
import { useAccionesDetalle } from '../../src/components/detalle/useAcciones';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Cargando, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { listarItems, listarPagos, obtenerCotizacion, saldoCotizacion, totalDe, type Cotizacion, type ItemGuardado, type Pago } from '../../src/db/cotizaciones';
import { calcularTotales, estadoVisible, numeroCotizacion, siguientePaso } from '../../src/lib/cotizacion';
import { fechaCorta } from '../../src/lib/fechas';
import { diaLocal, formatearMonto, hoyISO } from '../../src/lib/format';
import { useDiseno } from '../../src/ui/diseno';
import { usePaleta } from '../../src/ui/paleta';
import { espacios } from '../../src/ui/tokens';

/** Detalle de la cotización: partidas, envío, respuesta del cliente, avance del trabajo y cobros (HU-02..06). */
export default function DetalleCotizacion() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { opciones } = useDialogos();
  const { esTablet } = useDiseno();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [c, setC] = useState<Cotizacion | null>(null);
  const [partidas, setPartidas] = useState<ItemGuardado[]>([]);
  const [pagos, setPagos] = useState<Pago[]>([]);
  const [estado, setEstado] = useState<'cargando' | 'listo' | 'no_existe' | 'error'>('cargando');
  const [respuesta, setRespuesta] = useState<'aprobar' | 'rechazar' | null>(null);
  const [refrescando, setRefrescando] = useState(false);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    try {
      const [cot, items, ps] = await Promise.all([obtenerCotizacion(db, id), listarItems(db, id), listarPagos(db, id)]);
      setC(cot);
      setPartidas(items);
      setPagos(ps);
      setEstado(cot ? 'listo' : 'no_existe');
    } catch (e) {
      console.error(e);
      setEstado('error');
    }
  }, [db, id]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const a = useAccionesDetalle(c, cargar);
  const volver = () => (router.canGoBack() ? router.back() : router.replace('/cotizaciones'));

  function menu() {
    if (!c) return;
    opciones(numeroCotizacion(c.numero), [
      ...(c.estado === 'pendiente' && puede('cotizar') ? [{ icono: 'create-outline' as const, texto: 'Editar', onPress: () => router.push(`/cotizacion?id=${c.id}`) }] : []),
      { icono: 'copy-outline', texto: 'Duplicar con fecha de hoy', onPress: () => void a.duplicar() },
      { icono: 'document-text-outline', texto: 'Compartir el PDF', onPress: () => void a.pdf.cotizacion(c) },
      { icono: 'logo-whatsapp', texto: 'Escribir por WhatsApp', onPress: () => a.whatsapp.elegir(c) },
      ...(puede('borrar_cotizacion') ? [{ icono: 'trash-outline' as const, texto: 'Borrar cotización', peligro: true, onPress: () => void a.borrar() }] : []),
    ]);
  }

  const encabezado = (
    <EncabezadoApp
      titulo={c ? numeroCotizacion(c.numero) : 'Cotización'}
      subtitulo={c?.cliente}
      onAtras={volver}
      acciones={c ? <BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones" onPress={menu} /> : null}
    />
  );

  if (estado !== 'listo' || !c) {
    return (
      <Pantalla encabezado={encabezado}>
        {estado === 'cargando' ? (
          <Cargando filas={5} />
        ) : (
          <Aviso
            titulo={estado === 'error' ? 'No se pudo abrir la cotización' : 'Esta cotización ya no existe'}
            mensaje={estado === 'error' ? 'Toca Reintentar.' : 'Pudo haberse borrado desde otro usuario del negocio.'}
            icono={estado === 'error' ? 'cloud-offline-outline' : 'document-outline'}
            accion={estado === 'error' ? 'Reintentar' : 'Ver cotizaciones'}
            iconoAccion={estado === 'error' ? 'refresh' : 'list'}
            onAccion={estado === 'error' ? () => void cargar() : () => router.replace('/cotizaciones')}
          />
        )}
      </Pantalla>
    );
  }

  const visible = estadoVisible(c, hoy);
  const paso = siguientePaso(c.estado);
  const saldo = saldoCotizacion(c);
  const aceptada = ['aprobada', 'en_trabajo', 'terminada', 'cobrada'].includes(c.estado);
  const cobrable = ['aprobada', 'en_trabajo', 'terminada'].includes(c.estado) && saldo > 0 && puede('cobrar');

  const acciones = (
    <View className="gap-m">
      {visible === 'pendiente' ? (
        <>
          <BotonDegradado texto="Enviar al cliente" icono="paper-plane" onPress={a.compartir} />
          <View className="flex-row gap-s">
            <BotonDegradado texto="Aprobó" icono="checkmark-done" variante="contorno" className="flex-1" onPress={async () => (await a.poderResponder()) && setRespuesta('aprobar')} />
            <BotonDegradado texto="Rechazó" icono="close-circle-outline" variante="contorno" className="flex-1" onPress={async () => (await a.poderResponder()) && setRespuesta('rechazar')} />
          </View>
        </>
      ) : null}
      {visible === 'vencida' ? <BotonDegradado texto="Duplicar con fecha de hoy" icono="copy" onPress={() => void a.duplicar()} /> : null}
      {cobrable ? <BotonDegradado texto={`Registrar pago · saldo ${formatearMonto(saldo)}`} icono="wallet" onPress={() => router.push(`/pago?cotizacion=${c.id}`)} /> : null}
      {paso && puede('cotizar') ? <BotonDegradado texto={paso.texto} icono={paso.estado === 'en_trabajo' ? 'construct' : 'flag'} variante={cobrable ? 'contorno' : 'marca'} onPress={() => void a.avanzar()} /> : null}
      {aceptada || c.estado === 'rechazada' ? <BotonDegradado texto="Compartir el PDF" icono="document-text-outline" variante="contorno" onPress={() => void a.pdf.cotizacion(c)} /> : null}
    </View>
  );

  return (
    <Pantalla
      encabezado={encabezado}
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
      <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
        <View className={`gap-l ${esTablet ? 'flex-1' : ''}`}>
          <Aparece>
            <Resumen c={c} hoy={hoy} />
          </Aparece>
          <Aparece indice={1}>
            <Hoja relleno={espacios.xl} className="gap-l">
              <Progreso estado={c.estado} />
              {acciones}
            </Hoja>
          </Aparece>
          {aceptada && c.firma ? (
            <Aparece indice={2}>
              <Hoja relleno={espacios.xl} className="gap-s">
                <TituloSeccion titulo="Firma de aprobación" subtitulo={`${c.aprobada_por} · ${c.aprobada_en ? fechaCorta(diaLocal(c.aprobada_en)) : ''}`} />
                <VerFirma firma={c.firma} />
              </Hoja>
            </Aparece>
          ) : null}
        </View>
        <View className={`gap-l ${esTablet ? 'flex-1' : ''}`}>
          <Aparece indice={2}>
            <Hoja relleno={espacios.xl} className="gap-l">
              <TituloSeccion titulo="Partidas" subtitulo={`${partidas.length} ${partidas.length === 1 ? 'partida' : 'partidas'}`} />
              <ListaPartidas partidas={partidas} />
              <Totales t={calcularTotales(partidas, c.descuento)} descuento={c.descuento} />
              {c.notas ? <Text className="text-[13.5px] text-gris">Notas: {c.notas}</Text> : null}
            </Hoja>
          </Aparece>
          {aceptada ? (
            <Aparece indice={3}>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="Pagos" subtitulo={pagos.length ? 'Toca un pago para su recibo' : 'Todavía no hay pagos'} />
                <ListaPagos pagos={pagos} total={totalDe(c)} hoy={hoy} onPago={a.menuPago} />
              </Hoja>
            </Aparece>
          ) : null}
        </View>
      </View>

      {respuesta ? (
        <HojaRespuesta
          visible
          modo={respuesta}
          nombreSugerido={c.cliente}
          total={formatearMonto(totalDe(c))}
          onCerrar={() => setRespuesta(null)}
          onAprobar={async (nombre, firma) => {
            await a.aprobar(nombre, firma);
            setRespuesta(null);
          }}
          onRechazar={async (motivo) => {
            await a.rechazar(motivo);
            setRespuesta(null);
          }}
        />
      ) : null}
    </Pantalla>
  );
}
