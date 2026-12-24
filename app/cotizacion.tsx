import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { useSesion } from '../src/auth';
import { TextoError } from '../src/components/TextoError';
import { Text } from '../src/components/Texto';
import { EditorPartida } from '../src/components/cotizacion/EditorPartida';
import { ListaPartidas } from '../src/components/cotizacion/ListaPartidas';
import { SelectorCatalogo } from '../src/components/cotizacion/SelectorCatalogo';
import { SelectorCliente } from '../src/components/cotizacion/SelectorCliente';
import { Totales } from '../src/components/cotizacion/Totales';
import { useFormularioCotizacion } from '../src/components/cotizacion/useFormulario';
import { Aparece, Aviso, Avatar, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Pulsa, TituloSeccion, useDialogos } from '../src/components/ui';
import { venceEl } from '../src/lib/cotizacion';
import { fechaCorta } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { useDiseno } from '../src/ui/diseno';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

/** Alta y edición de una cotización con partidas de materiales y mano de obra (HU-01, F1-T4). */
export default function CotizacionFormulario() {
  const pal = usePaleta();
  const { usuario } = useSesion();
  const { avisar, confirmar, toast } = useDialogos();
  const { esTablet } = useDiseno();
  const params = useLocalSearchParams<{ id?: string; clienteId?: string }>();
  const id = params.id ? Number(params.id) : undefined;
  const f = useFormularioCotizacion(id, params.clienteId ? Number(params.clienteId) : undefined);
  const [hoja, setHoja] = useState<'cliente' | 'catalogo' | 'partida' | null>(null);
  const [editando, setEditando] = useState<number | null>(null);
  const [guardando, setGuardando] = useState(false);
  const elegidos = useMemo(() => {
    const m = new Map<number, number>();
    for (const p of f.partidas) if (p.catalogo_id) m.set(p.catalogo_id, (m.get(p.catalogo_id) ?? 0) + p.cantidad);
    return m;
  }, [f.partidas]);

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/cotizaciones'));

  async function guardar() {
    setGuardando(true);
    try {
      const nuevo = await f.guardar(usuario?.nombre ?? null);
      if (nuevo == null) return;
      toast({ texto: 'Guardado correctamente.', icono: 'checkmark-circle' });
      if (id != null) volver();
      else router.replace(`/cotizacion/${nuevo}`);
    } catch (e) {
      console.error(e);
      void avisar({
        titulo: 'No se pudo guardar. Intenta de nuevo.',
        mensaje: e instanceof Error ? e.message : undefined,
        tipo: 'error',
      });
    } finally {
      setGuardando(false);
    }
  }

  async function quitar(i: number) {
    if (
      await confirmar({
        titulo: '¿Quitar la partida?',
        mensaje: f.partidas[i]?.descripcion,
        icono: 'trash-outline',
        textoAceptar: 'Quitar',
        peligro: true,
      })
    )
      f.quitarPartida(i);
  }

  const encabezado = <EncabezadoApp titulo={id != null ? 'Editar cotización' : 'Nueva cotización'} subtitulo={f.clienteNombre || 'Materiales y mano de obra'} onAtras={volver} />;
  const hoy = hoyISO();

  const hojaCliente = (
    <Aparece>
      <Hoja relleno={espacios.xl} className="gap-l">
        <TituloSeccion titulo="Cliente y trabajo" subtitulo="Lo que verá el cliente en el PDF" />
        <View className="gap-[6px]">
          <Text className="ml-[4px] text-[13px] font-negrita text-tinta">Cliente</Text>
          <Pulsa
            onPress={() => setHoja('cliente')}
            accessibilityLabel={f.clienteNombre ? `Cliente: ${f.clienteNombre}. Tocar para cambiar` : 'Elegir cliente'}
            className={`min-h-[58px] flex-row items-center gap-m rounded-pildora border-[1.5px] bg-fondo px-[10px] ${f.errores.cliente ? 'border-peligro' : 'border-linea'}`}
          >
            {f.clienteNombre ? (
              <Avatar nombre={f.clienteNombre} tamano={40} />
            ) : (
              <View className="h-10 w-10 items-center justify-center rounded-pildora bg-marca-suave">
                <Ionicons name="person-add" size={19} color={pal.acento} />
              </View>
            )}
            <Text className={`flex-1 text-[15px] ${f.clienteNombre ? 'font-extra text-tinta' : 'text-gris'}`} numberOfLines={1}>
              {f.clienteNombre || 'Elegir o crear cliente'}
            </Text>
            <Ionicons name="chevron-down" size={20} color={pal.gris} />
          </Pulsa>
          {f.errores.cliente ? <TextoError texto={f.errores.cliente} /> : null}
        </View>
        <Campo
          etiqueta="Trabajo a cotizar"
          icono="construct-outline"
          placeholder="Ej.: Cambio de grifería del baño"
          value={f.concepto}
          onChangeText={f.setConcepto}
          error={f.errores.concepto}
          maxLength={120}
        />
        <View className="gap-s">
          <Text className="ml-[4px] text-[13px] font-negrita text-tinta">Vigencia</Text>
          <Chips<string>
            etiqueta="Vigencia en días"
            valor={['7', '15', '30'].includes(f.vigencia) ? f.vigencia : null}
            onCambiar={f.setVigencia}
            opciones={['7', '15', '30'].map((d) => ({
              valor: d,
              texto: `${d} días`,
            }))}
          />
          <Campo
            etiqueta="Otra vigencia"
            icono="hourglass-outline"
            keyboardType="number-pad"
            sufijo="días"
            value={f.vigencia}
            onChangeText={f.setVigencia}
            error={f.errores.vigencia}
            ayuda={Number(f.vigencia) > 0 ? `Válida hasta el ${fechaCorta(venceEl(hoy, Number(f.vigencia)))}` : undefined}
          />
        </View>
      </Hoja>
    </Aparece>
  );
  const hojaPartidas = (
    <Aparece indice={1}>
      <Hoja relleno={espacios.xl} curva className="gap-l">
        <TituloSeccion titulo="Partidas" subtitulo={f.partidas.length ? `${f.partidas.length} ${f.partidas.length === 1 ? 'partida' : 'partidas'}` : 'Materiales y mano de obra'} />
        {f.partidas.length ? (
          <ListaPartidas
            partidas={f.partidas}
            onEditar={(i) => {
              setEditando(i);
              setHoja('partida');
            }}
            onQuitar={(i) => void quitar(i)}
          />
        ) : (
          <Text className="text-[14px] text-gris">Agrega lo que vas a cobrar: elige del catálogo o escribe cada partida.</Text>
        )}
        {f.errores.partidas ? <TextoError texto={f.errores.partidas} /> : null}
        <View className="flex-row flex-wrap gap-s">
          <BotonDegradado texto="Del catálogo" icono="pricetags-outline" variante="contorno" className="min-w-[150px] flex-1" onPress={() => setHoja('catalogo')} />
          <BotonDegradado
            texto="Escribir partida"
            icono="create-outline"
            variante="contorno"
            className="min-w-[150px] flex-1"
            onPress={() => {
              setEditando(null);
              setHoja('partida');
            }}
          />
        </View>
        <Totales t={f.totales} descuento={f.porcentaje} animar />
      </Hoja>
    </Aparece>
  );
  const hojaDescuento = (
    <Aparece indice={2}>
      <Hoja relleno={espacios.xl} className="gap-l">
        <TituloSeccion titulo="Descuento y notas" subtitulo="Opcional" />
        <Campo etiqueta="Descuento" icono="pricetags-outline" placeholder="0" keyboardType="decimal-pad" sufijo="%" value={f.descuento} onChangeText={f.setDescuento} error={f.errores.descuento} />
        <Campo etiqueta="Notas para el cliente" icono="document-text-outline" placeholder="Ej.: Incluye garantía de 3 meses" value={f.notas} onChangeText={f.setNotas} multiline maxLength={400} />
      </Hoja>
    </Aparece>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla
        encabezado={encabezado}
        pie={
          f.bloqueada ? undefined : (
            <BotonDegradado texto={id != null ? 'Guardar cambios' : 'Guardar cotización'} icono="checkmark" onPress={() => void guardar()} cargando={guardando} deshabilitado={f.cargando} />
          )
        }
      >
        {f.cargando ? (
          <Cargando filas={4} />
        ) : f.bloqueada ? (
          <Aviso titulo="No se puede editar" mensaje={f.bloqueada} icono="lock-closed-outline" accion="Volver" iconoAccion="arrow-back" onAccion={volver} />
        ) : (
          <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
            {esTablet ? (
              <>
                <View className="flex-1 gap-l">
                  {hojaCliente}
                  {hojaDescuento}
                </View>
                <View className="flex-1 gap-l">{hojaPartidas}</View>
              </>
            ) : (
              <>
                {hojaCliente}
                {hojaPartidas}
                {hojaDescuento}
              </>
            )}
          </View>
        )}
      </Pantalla>

      <SelectorCliente
        visible={hoja === 'cliente'}
        clientes={f.clientes}
        elegido={f.clienteId}
        onCreado={f.cargarClientes}
        onElegir={(cid, nombre) => {
          f.elegirCliente(cid, nombre);
          setHoja(null);
        }}
        onCerrar={() => setHoja(null)}
      />
      <SelectorCatalogo
        visible={hoja === 'catalogo'}
        items={f.catalogo}
        elegidos={elegidos}
        onElegir={(item) => {
          f.agregarDelCatalogo(item);
          toast({ texto: `${item.nombre} agregado`, icono: 'add-circle' });
        }}
        onCerrar={() => setHoja(null)}
      />
      {hoja === 'partida' ? (
        <EditorPartida
          key={editando ?? 'nueva'}
          visible
          inicial={editando != null ? f.partidas[editando] : null}
          onGuardar={(p) => {
            f.guardarPartida(p, editando);
            setHoja(null);
          }}
          onCerrar={() => setHoja(null)}
        />
      ) : null}
    </KeyboardAvoidingView>
  );
}
