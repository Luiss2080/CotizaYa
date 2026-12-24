import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Pulsa, TituloSeccion, useDialogos } from '../src/components/ui';
import { leerNegocio, guardarNegocio, type Negocio } from '../src/db/negocio';
import { compartirPdf, elegirLogo, imagenParaPdf } from '../src/lib/archivos';
import { MENSAJES } from '../src/lib/cotizacion';
import { htmlCotizacion } from '../src/lib/documentos';
import { hoyISO } from '../src/lib/format';
import { mostrarTelefono, validarTelefono } from '../src/lib/mensajes';
import { validarNombre } from '../src/lib/validacion';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

/** Datos del negocio para el PDF (HU-02, F2-T1): nombre, logo, teléfono, dirección, condiciones y vigencia. */
export default function DatosNegocio() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { avisar, toast } = useDialogos();
  const [n, setN] = useState<Negocio | null>(null);
  const [errores, setErrores] = useState<{ nombre?: string; telefono?: string; vigencia?: string }>({});
  const [vigencia, setVigencia] = useState('15');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    void leerNegocio(db).then((x) => {
      setN(x);
      setVigencia(String(x.vigencia));
    });
  }, [db]);

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/ajustes'));
  const cambiar = (p: Partial<Negocio>) => setN((x) => (x ? { ...x, ...p } : x));

  async function logo() {
    try {
      const uri = await elegirLogo();
      if (uri) cambiar({ logo: uri });
    } catch (e) {
      void avisar({ titulo: 'No se pudo usar la imagen', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  function validar(): boolean {
    if (!n) return false;
    const dias = Number(vigencia);
    const e = {
      nombre: validarNombre(n.nombre, { minimo: 2, maximo: 60 }) ?? undefined,
      telefono: validarTelefono(n.telefono ?? '') ?? undefined,
      vigencia: !Number.isInteger(dias) || dias < 1 || dias > 180 ? 'Usa entre 1 y 180 días' : undefined,
    };
    setErrores(e);
    return !e.nombre && !e.telefono && !e.vigencia;
  }

  async function guardar() {
    if (!n || !validar()) return;
    setGuardando(true);
    try {
      await guardarNegocio(db, { ...n, vigencia: Number(vigencia) });
      toast({ texto: 'Guardado correctamente.', icono: 'checkmark-circle' });
      volver();
    } catch {
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  /** PDF de muestra con los datos que están en pantalla (sin guardar). */
  async function muestra() {
    if (!n || !validar()) return;
    const hoy = hoyISO();
    const html = htmlCotizacion(
      {
        negocio: { nombre: n.nombre, telefono: n.telefono ? mostrarTelefono(n.telefono) : null, direccion: n.direccion, condiciones: n.condiciones, logo: n.logo },
        numero: 1,
        cliente: { nombre: 'Cliente de ejemplo', telefono: null, direccion: null },
        concepto: 'Trabajo de ejemplo',
        fecha: hoy,
        vigenciaDias: Number(vigencia),
        estado: 'pendiente',
        descuento: 0,
        partidas: [
          { tipo: 'material', descripcion: 'Material de ejemplo', cantidad: 2, precio: 45, unidad: 'unidad' },
          { tipo: 'mano_obra', descripcion: 'Mano de obra de ejemplo', cantidad: 1, precio: 150, unidad: 'global' },
        ],
        notas: null,
        aprobada: null,
      },
      hoy,
      n.logo ? null : await imagenParaPdf(imagenes.marcaPdf),
    );
    await compartirPdf(html, 'Vista previa de la cotización').catch(() => avisar({ titulo: 'No se pudo generar el PDF', tipo: 'error' }));
  }

  const encabezado = <EncabezadoApp titulo="Mi negocio" subtitulo="Así aparece en tus cotizaciones y recibos" onAtras={volver} />;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={encabezado} pie={<BotonDegradado texto="Guardar" icono="checkmark" onPress={() => void guardar()} cargando={guardando} deshabilitado={!n} />}>
        {!n ? (
          <Cargando filas={3} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} curva className="gap-l">
                <View className="flex-row items-center gap-l">
                  <Pulsa onPress={() => void logo()} accessibilityLabel={n.logo ? 'Cambiar logo' : 'Elegir logo'} className="h-[88px] w-[88px] items-center justify-center overflow-hidden rounded-tarjeta border-[1.5px] border-dashed border-marca bg-marca-suave">
                    {n.logo ? <Image source={{ uri: n.logo }} style={{ width: 84, height: 84 }} resizeMode="contain" accessibilityIgnoresInvertColors /> : <Ionicons name="image-outline" size={30} color={pal.acento} />}
                  </Pulsa>
                  <View className="flex-1 gap-s">
                    <Text className="font-extra text-[15px] text-tinta">Logo</Text>
                    <Text className="text-[12.5px] text-gris">PNG o JPG de hasta 700 KB. {MENSAJES.rp02}</Text>
                    {n.logo ? (
                      <Pulsa onPress={() => cambiar({ logo: null })} accessibilityLabel="Quitar logo" className="self-start">
                        <Text className="font-extra text-[13.5px] text-peligro dark:text-peligro-claro">Quitar logo</Text>
                      </Pulsa>
                    ) : null}
                  </View>
                </View>
                <Campo etiqueta="Nombre del negocio" icono="briefcase" placeholder="Ej.: Instalaciones del Valle" value={n.nombre} onChangeText={(t) => cambiar({ nombre: t })} error={errores.nombre} maxLength={60} />
                <Campo etiqueta="Celular o WhatsApp" icono="call" placeholder="Ej.: 71234567" keyboardType="phone-pad" value={n.telefono ?? ''} onChangeText={(t) => cambiar({ telefono: t })} error={errores.telefono} />
                <Campo etiqueta="Dirección (opcional)" icono="location" placeholder="Ej.: Calle Jordán 450" value={n.direccion ?? ''} onChangeText={(t) => cambiar({ direccion: t })} maxLength={120} />
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="Condiciones y vigencia" subtitulo="Van al pie del PDF" />
                <Campo etiqueta="Condiciones" icono="document-text" placeholder="Ej.: 50 % de anticipo. Garantía de 3 meses en mano de obra." value={n.condiciones ?? ''} onChangeText={(t) => cambiar({ condiciones: t })} multiline maxLength={400} />
                <Text className="ml-[4px] text-[13px] font-negrita text-tinta">Vigencia por defecto</Text>
                <Chips<string> etiqueta="Vigencia por defecto" valor={['7', '15', '30'].includes(vigencia) ? vigencia : null} onCambiar={setVigencia} opciones={['7', '15', '30'].map((d) => ({ valor: d, texto: `${d} días` }))} />
                <Campo etiqueta="Otra cantidad de días" icono="hourglass-outline" keyboardType="number-pad" sufijo="días" value={vigencia} onChangeText={setVigencia} error={errores.vigencia} />
                <BotonDegradado texto="Ver un PDF de muestra" icono="eye-outline" variante="contorno" onPress={() => void muestra()} />
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
