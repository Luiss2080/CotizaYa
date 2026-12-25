import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { VerFirma } from '../../src/components/Firma';
import { Text } from '../../src/components/Texto';
import { ListaPartidas } from '../../src/components/cotizacion/ListaPartidas';
import { Totales } from '../../src/components/cotizacion/Totales';
import { HojaRespuesta } from '../../src/components/detalle/HojaRespuesta';
import { Aparece, Aviso, BotonDegradado, Cargando, EncabezadoApp, Hoja, Pantalla, TituloSeccion } from '../../src/components/ui';
import { aprobarCotizacion, listarItems, obtenerPorToken, rechazarCotizacion, registrarApertura, totalDe, type Cotizacion, type ItemGuardado } from '../../src/db/cotizaciones';
import { leerNegocio, type Negocio } from '../../src/db/negocio';
import { calcularTotales, numeroCotizacion, puedeResponder, venceEl } from '../../src/lib/cotizacion';
import { fechaCorta } from '../../src/lib/fechas';
import { diaLocal, formatearMonto, hoyISO } from '../../src/lib/format';
import { mostrarTelefono } from '../../src/lib/mensajes';
import { imagenes } from '../../src/ui/imagenes';
import { avisarAhora } from '../../src/ui/notificaciones';
import { espacios } from '../../src/ui/tokens';

/**
 * Página de la cotización para el cliente (HU-03 y HU-04): la ve, la aprueba con su nombre o la rechaza.
 * Cada apertura se registra; solo la primera genera aviso (RP-04). Un enlace vencido o ya respondido no aprueba (RP-03).
 */
export default function PaginaCliente() {
  const db = useSQLiteContext();
  const { token, origen } = useLocalSearchParams<{ token: string; origen?: string }>();
  const [c, setC] = useState<Cotizacion | null | undefined>(undefined);
  const [partidas, setPartidas] = useState<ItemGuardado[]>([]);
  const [negocio, setNegocio] = useState<Negocio | null>(null);
  const [modo, setModo] = useState<'aprobar' | 'rechazar' | null>(null);
  const [hecho, setHecho] = useState<'aprobada' | 'rechazada' | null>(null);
  const registrada = useRef(false);
  const hoy = hoyISO();

  useEffect(() => {
    (async () => {
      const cot = await obtenerPorToken(db, String(token));
      setC(cot);
      if (!cot) return;
      const [items, n] = await Promise.all([listarItems(db, cot.id), leerNegocio(db)]);
      setPartidas(items);
      setNegocio(n);
      // En modo desarrollo React monta dos veces: la referencia evita registrar dos aperturas.
      if (registrada.current) return;
      registrada.current = true;
      const { avisar } = await registrarApertura(db, cot.id, origen === 'presencial' ? 'presencial' : 'enlace');
      if (avisar) void avisarAhora(`${cot.cliente} abrió tu cotización`, `${numeroCotizacion(cot.numero)} · ${cot.concepto}`, `/cotizacion/${cot.id}`);
    })().catch(() => setC(null));
  }, [db, token, origen]);

  const salir = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const encabezado = <EncabezadoApp titulo={negocio?.nombre ?? 'Cotización'} subtitulo={c ? `${numeroCotizacion(c.numero)} para ${c.cliente}` : 'Página para el cliente'} onAtras={salir} />;

  if (c === undefined) return <Pantalla encabezado={encabezado}><Cargando filas={4} /></Pantalla>;
  if (!c) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso titulo="Este enlace no es válido" mensaje="Pídele al negocio que te mande la cotización de nuevo." imagen={imagenes.vacios.busqueda} accion="Volver" iconoAccion="arrow-back" onAccion={salir} />
      </Pantalla>
    );
  }

  const puede = puedeResponder(c, hoy);
  const total = totalDe(c);

  async function aprobar(nombre: string, firma: string | null) {
    // Si ya no se podía (otra persona respondió o venció), la recarga muestra el motivo (RP-03).
    await aprobarCotizacion(db, c!.id, nombre, firma, hoy)
      .then(() => setHecho('aprobada'))
      .catch(() => setHecho(null));
    setModo(null);
    setC(await obtenerPorToken(db, String(token)));
  }

  async function rechazar(motivo: string | null) {
    await rechazarCotizacion(db, c!.id, motivo, hoy);
    setHecho('rechazada');
    setModo(null);
    setC(await obtenerPorToken(db, String(token)));
  }

  return (
    <Pantalla encabezado={encabezado} pie={puede.ok && !hecho ? <View className="flex-row gap-s"><BotonDegradado texto="Rechazar" icono="close" variante="contorno" className="flex-1" onPress={() => setModo('rechazar')} /><BotonDegradado texto="Aprobar" icono="checkmark-done" className="flex-[1.4]" onPress={() => setModo('aprobar')} /></View> : undefined}>
      {hecho || !puede.ok ? (
        <Aparece>
          <Aviso
            titulo={hecho === 'aprobada' ? 'Listo, cotización aprobada' : hecho === 'rechazada' ? 'Respuesta enviada' : c.estado === 'pendiente' ? 'Esta cotización venció' : 'Esta cotización ya fue respondida'}
            mensaje={hecho === 'aprobada' ? `${negocio?.nombre ?? 'El negocio'} ya puede empezar el trabajo.` : hecho === 'rechazada' ? 'Gracias por avisar.' : puede.ok ? undefined : puede.motivo}
            imagen={hecho === 'aprobada' ? imagenes.ilustraciones.firma : imagenes.vacios.cotizaciones}
          />
        </Aparece>
      ) : null}
      <Aparece indice={1}>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <Text className="font-extra text-[14px] text-acento">{numeroCotizacion(c.numero)}</Text>
          <Text className="font-extra text-[21px] leading-[27px] text-tinta">{c.concepto}</Text>
          <Text className="text-[13.5px] text-gris">
            Del {fechaCorta(c.fecha)} · válida hasta el {fechaCorta(venceEl(c.fecha, c.vigencia_dias))}
          </Text>
          <View className="rounded-pildora bg-marca-suave px-l py-m">
            <Text className="text-[13px] text-gris">Total a pagar</Text>
            <Text className="font-extra text-[28px] text-acento">{formatearMonto(total)}</Text>
          </View>
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.xl} className="gap-l">
          <TituloSeccion titulo="Detalle" subtitulo="Materiales y mano de obra" />
          <ListaPartidas partidas={partidas} />
          <Totales t={calcularTotales(partidas, c.descuento)} descuento={c.descuento} />
          {c.notas ? <Text className="text-[13.5px] text-gris">{c.notas}</Text> : null}
          {negocio?.condiciones ? <Text className="text-[12.5px] text-gris">Condiciones: {negocio.condiciones}</Text> : null}
        </Hoja>
      </Aparece>
      {c.firma ? (
        <Aparece indice={3}>
          <Hoja relleno={espacios.xl} className="gap-s">
            <TituloSeccion titulo={`Aprobada por ${c.aprobada_por}`} subtitulo={c.aprobada_en ? fechaCorta(diaLocal(c.aprobada_en)) : undefined} />
            <VerFirma firma={c.firma} />
          </Hoja>
        </Aparece>
      ) : null}
      <Text className="text-center text-[12.5px] text-gris">
        {negocio?.telefono ? `¿Dudas? Escribe a ${negocio.nombre} al ${mostrarTelefono(negocio.telefono)}.` : 'Si tienes dudas, consulta al negocio antes de aprobar.'}
      </Text>
      {modo ? <HojaRespuesta visible modo={modo} nombreSugerido="" total={formatearMonto(total)} onCerrar={() => setModo(null)} onAprobar={aprobar} onRechazar={rechazar} /> : null}
    </Pantalla>
  );
}
