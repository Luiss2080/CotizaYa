import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { usePdf } from '../src/components/usePdf';
import { Aparece, Aviso, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, SelectorFecha, TituloSeccion, useDialogos } from '../src/components/ui';
import { listarPagos, obtenerCotizacion, registrarPago, saldoCotizacion, totalDe, type Cotizacion } from '../src/db/cotizaciones';
import { MEDIOS, numeroCotizacion, numeroRecibo, saldoDe, validarPago } from '../src/lib/cotizacion';
import { formatearMonto, horaActual, hoyISO, leerMonto, montoParaCampo } from '../src/lib/format';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

type Medio = (typeof MEDIOS)[number]['valor'];

/** Registrar un anticipo o pago (HU-06): no acepta más que el saldo (RP-06) y ofrece el recibo en PDF. */
export default function RegistrarPago() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { avisar, confirmar } = useDialogos();
  const pdf = usePdf();
  const id = Number(useLocalSearchParams<{ cotizacion: string }>().cotizacion);
  const [c, setC] = useState<Cotizacion | null | undefined>(undefined);
  const [monto, setMonto] = useState('');
  const [medio, setMedio] = useState<Medio>('efectivo');
  const [nota, setNota] = useState('');
  const [fecha, setFecha] = useState(hoyISO());
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    void obtenerCotizacion(db, id).then(setC);
  }, [db, id]);

  const volver = () => (router.canGoBack() ? router.back() : router.replace(`/cotizacion/${id}`));
  const saldo = c ? saldoCotizacion(c) : 0;
  const escrito = leerMonto(monto);
  const quedaria = Number.isFinite(escrito) && escrito > 0 ? saldoDe(saldo, [{ monto: escrito }]) : null;

  async function guardar() {
    if (!c) return;
    const r = validarPago(monto, saldo, c.estado);
    if ('error' in r) return setError(r.error);
    setError(null);
    setGuardando(true);
    try {
      const pagoId = await registrarPago(db, c.id, { monto: r.monto, medio, nota: nota.trim() || null, fecha, hora: horaActual(), usuario: usuario?.nombre ?? null });
      const [actual, pagos] = await Promise.all([obtenerCotizacion(db, c.id), listarPagos(db, c.id)]);
      const pago = pagos.find((p) => p.id === pagoId);
      const completo = actual?.estado === 'cobrada';
      const quiere = await confirmar({
        titulo: completo ? 'Cotización cobrada' : 'Pago registrado',
        mensaje: `${pago ? numeroRecibo(pago.numero) + ' · ' : ''}${formatearMonto(r.monto)}. ${completo ? 'Ya no queda saldo.' : `Queda un saldo de ${formatearMonto(actual ? saldoCotizacion(actual) : 0)}.`} ¿Compartir el recibo?`,
        icono: completo ? 'checkmark-done-circle' : 'receipt-outline',
        textoAceptar: 'Compartir recibo',
        textoCancelar: 'Ahora no',
      });
      if (quiere && actual && pago) await pdf.recibo(actual, pago);
      volver();
    } catch (e) {
      void avisar({ titulo: 'No se pudo guardar el pago', mensaje: e instanceof Error ? e.message : 'Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const encabezado = <EncabezadoApp titulo="Registrar pago" subtitulo={c ? `${numeroCotizacion(c.numero)} · ${c.cliente}` : 'Anticipo o pago'} onAtras={volver} />;

  if (c === undefined) return <Pantalla encabezado={encabezado}><Cargando filas={3} /></Pantalla>;
  if (!c || saldo <= 0) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso titulo={c ? 'No queda saldo por cobrar' : 'La cotización ya no existe'} mensaje={c ? 'Esta cotización ya está cobrada.' : undefined} imagen={imagenes.vacios.pagos} accion="Volver" iconoAccion="arrow-back" onAccion={volver} />
      </Pantalla>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={encabezado} pie={<BotonDegradado texto="Guardar pago" icono="checkmark" onPress={() => void guardar()} cargando={guardando} />}>
        <Aparece>
          <Hoja relleno={espacios.xl} curva className="gap-l">
            <View className="flex-row justify-between gap-m">
              <Dato etiqueta="Total" valor={formatearMonto(totalDe(c))} />
              <Dato etiqueta="Cobrado" valor={formatearMonto(c.pagado)} />
              <Dato etiqueta="Saldo" valor={formatearMonto(saldo)} fuerte />
            </View>
            <Campo etiqueta="Monto que te pagan" icono="cash-outline" placeholder="0" keyboardType="decimal-pad" sufijo="Bs" value={monto} onChangeText={(t) => { setMonto(t); setError(null); }} error={error} autoFocus />
            <View className="flex-row flex-wrap gap-s">
              {[0.5, 1].map((parte) => (
                <BotonDegradado key={parte} texto={parte === 1 ? `Todo el saldo (${formatearMonto(saldo)})` : `La mitad (${formatearMonto(saldo / 2)})`} variante="contorno" className="min-w-[150px] flex-1" onPress={() => setMonto(montoParaCampo(Math.round(saldo * parte * 100) / 100))} />
              ))}
            </View>
            {quedaria != null && quedaria >= 0 ? (
              <Text className="text-[13.5px] text-gris" accessibilityLiveRegion="polite">
                {quedaria === 0 ? 'Con este pago la cotización queda cobrada.' : `Después de este pago queda ${formatearMonto(quedaria)}.`}
              </Text>
            ) : null}
          </Hoja>
        </Aparece>
        <Aparece indice={1}>
          <Hoja relleno={espacios.xl} className="gap-l">
            <TituloSeccion titulo="Cómo te pagó" />
            <Chips<Medio> etiqueta="Medio de pago" valor={medio} onCambiar={setMedio} opciones={MEDIOS.map((m) => ({ valor: m.valor, texto: m.texto, icono: m.icono }))} />
            <SelectorFecha etiqueta="Fecha del pago" valor={fecha} onCambiar={(f) => f && setFecha(f)} minimo={c.aprobada_en?.slice(0, 10) ?? c.fecha} />
            <Campo etiqueta="Nota (opcional)" icono="document-text-outline" placeholder="Ej.: Anticipo para materiales" value={nota} onChangeText={setNota} maxLength={120} />
          </Hoja>
        </Aparece>
      </Pantalla>
    </KeyboardAvoidingView>
  );
}

function Dato({ etiqueta, valor, fuerte }: { etiqueta: string; valor: string; fuerte?: boolean }) {
  return (
    <View className="flex-1">
      <Text className="text-[12.5px] text-gris">{etiqueta}</Text>
      <Text className={`font-extra ${fuerte ? 'text-[17px] text-deuda dark:text-deuda-claro' : 'text-[15px] text-tinta'}`} numberOfLines={1} adjustsFontSizeToFit>
        {valor}
      </Text>
    </View>
  );
}
