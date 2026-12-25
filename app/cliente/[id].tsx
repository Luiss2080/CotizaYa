import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Linking, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { FilaCotizacion } from '../../src/components/FilaCotizacion';
import { Text } from '../../src/components/Texto';
import { Aparece, Avatar, Aviso, BotonRedondo, Cargando, Chips, EncabezadoApp, FilaDato, Hoja, IconoMarca, Pantalla, Pulsa, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { cambiarFavorito, resumenCliente, type ClienteResumen } from '../../src/db/clientes';
import type { Cotizacion } from '../../src/db/cotizaciones';
import { buscarCotizaciones } from '../../src/db/listados';
import { fechaCorta } from '../../src/lib/fechas';
import { diaLocal, formatearMonto, hoyISO } from '../../src/lib/format';
import { mostrarTelefono, normalizarTelefono } from '../../src/lib/mensajes';
import { colores } from '../../src/theme';
import { imagenes } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

type Filtro = 'todas' | 'pendiente' | 'aceptadas' | 'rechazada';
const CUMPLE: Record<Filtro, (x: Cotizacion) => boolean> = {
  todas: () => true,
  pendiente: (x) => x.estado === 'pendiente',
  aceptadas: (x) => ['aprobada', 'en_trabajo', 'terminada', 'cobrada'].includes(x.estado),
  rechazada: (x) => x.estado === 'rechazada',
};

/** Ficha del cliente: lo cotizado, lo aceptado, lo que falta cobrar y todas sus cotizaciones. */
export default function FichaCliente() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { avisar, toast } = useDialogos();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [cliente, setCliente] = useState<ClienteResumen | null | undefined>(undefined);
  const [cotizaciones, setCotizaciones] = useState<Cotizacion[]>([]);
  const [filtro, setFiltro] = useState<Filtro>('todas');
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    const [c, lista] = await Promise.all([resumenCliente(db, id), buscarCotizaciones(db, { filtro: 'todas', texto: '', orden: 'recientes', clienteId: id, limite: 500 })]);
    setCliente(c);
    setCotizaciones(lista);
  }, [db, id]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/clientes'));
  if (cliente === undefined) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Cliente" onAtras={volver} />}>
        <Cargando />
      </Pantalla>
    );
  }
  if (cliente === null) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Cliente" onAtras={volver} />}>
        <Aviso titulo="No se encontró el cliente" mensaje="Puede que se haya borrado." imagen={imagenes.vacios.busqueda} accion="Ver clientes" onAccion={() => router.replace('/clientes')} />
      </Pantalla>
    );
  }

  const c = cliente;
  const telefono = normalizarTelefono(c.telefono);
  const abrir = (url: string) => {
    if (!telefono) return void avisar({ titulo: 'Falta el teléfono', mensaje: `Agrega el celular de ${c.nombre} en «Editar cliente».`, icono: 'call-outline', textoAceptar: 'Entendido' });
    void Linking.openURL(url);
  };

  async function alternarFavorito() {
    const nuevo = !c.favorito;
    await cambiarFavorito(db, c.id, nuevo);
    await cargar();
    toast({ texto: nuevo ? `${c.nombre.split(' ')[0]} está en tus favoritos` : 'Quitado de favoritos', icono: nuevo ? 'star' : 'star-outline', accion: { texto: 'Deshacer', onPress: () => void cambiarFavorito(db, c.id, !nuevo).then(cargar) } });
  }

  const visibles = cotizaciones.filter(CUMPLE[filtro]);
  const tasa = c.cotizaciones ? Math.round((c.aceptadas / c.cotizaciones) * 100) : 0;

  const encabezado = (
    <EncabezadoApp
      titulo={c.nombre}
      subtitulo={c.telefono ? mostrarTelefono(c.telefono) : 'Sin teléfono'}
      onAtras={volver}
      acciones={
        <>
          <BotonRedondo icono={c.favorito ? 'star' : 'star-outline'} etiqueta={c.favorito ? 'Quitar de favoritos' : 'Marcar como favorito'} onPress={() => void alternarFavorito()} />
          {puede('editar_cliente') ? <BotonRedondo icono="create-outline" etiqueta="Editar cliente" onPress={() => router.push({ pathname: '/cliente', params: { id: String(c.id) } })} /> : null}
        </>
      }
    />
  );

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <View className="flex-row items-center gap-m">
            <Avatar nombre={c.nombre} tamano={56} />
            <View className="flex-1">
              <Text className="text-[14px] text-gris">{c.porCobrar > 0 ? 'Por cobrar' : 'Cotizado en total'}</Text>
              <Text className={`font-extra text-[34px] tracking-[-1px] ${c.porCobrar > 0 ? 'text-deuda dark:text-deuda-claro' : 'text-tinta'}`} numberOfLines={1} adjustsFontSizeToFit>
                {formatearMonto(c.porCobrar > 0 ? c.porCobrar : c.cotizado)}
              </Text>
            </View>
          </View>
          <View className="flex-row gap-s">
            <Cifra valor={String(c.cotizaciones)} texto="Cotizaciones" />
            <Cifra valor={String(c.aceptadas)} texto="Aceptadas" />
            <Cifra valor={`${tasa} %`} texto="Aceptación" />
          </View>
        </Hoja>
      </Aparece>

      <Aparece indice={1} className="flex-row gap-s">
        {puede('cotizar') ? <Accion icono="document-text" texto="Cotizar" onPress={() => router.push(`/cotizacion?clienteId=${c.id}`)} /> : null}
        <Accion icono="logo-whatsapp" texto="WhatsApp" aviso={!telefono} onPress={() => abrir(`https://wa.me/${telefono}`)} />
        <Accion icono="call" texto="Llamar" aviso={!telefono} onPress={() => abrir(`tel:+${telefono}`)} />
      </Aparece>

      <Aparece indice={2} className="gap-m">
        <TituloSeccion titulo="Cotizaciones" subtitulo={`${cotizaciones.length} en total`} />
        <Chips<Filtro>
          etiqueta="Filtrar cotizaciones del cliente"
          deslizable
          valor={filtro}
          onCambiar={setFiltro}
          opciones={[
            { valor: 'todas', texto: 'Todas', contador: cotizaciones.length },
            { valor: 'pendiente', texto: 'Esperando', contador: cotizaciones.filter(CUMPLE.pendiente).length },
            { valor: 'aceptadas', texto: 'Aceptadas', contador: cotizaciones.filter(CUMPLE.aceptadas).length },
            { valor: 'rechazada', texto: 'Rechazadas', contador: cotizaciones.filter(CUMPLE.rechazada).length },
          ]}
        />
        {visibles.length === 0 ? (
          <Aviso
            titulo={cotizaciones.length ? 'Nada con este filtro' : 'Todavía no hay cotizaciones'}
            mensaje={cotizaciones.length ? undefined : 'Arma la primera cotización para este cliente.'}
            imagen={imagenes.vacios.cotizaciones}
            accion={cotizaciones.length || !puede('cotizar') ? undefined : 'Cotizar'}
            iconoAccion="add-circle"
            onAccion={() => router.push(`/cotizacion?clienteId=${c.id}`)}
          />
        ) : (
          <Hoja relleno={espacios.m}>
            {visibles.map((x, i) => (
              <View key={x.id}>
                {i > 0 ? <Separador /> : null}
                <FilaCotizacion c={x} hoy={hoy} sinCliente onPress={() => router.push(`/cotizacion/${x.id}`)} />
              </View>
            ))}
          </Hoja>
        )}
      </Aparece>

      <Aparece indice={3}>
        <Hoja relleno={espacios.l}>
          <TituloSeccion titulo="Datos" />
          <FilaDato etiqueta="Dirección" valor={c.direccion || '—'} />
          <FilaDato etiqueta="Última cotización" valor={c.ultima ? fechaCorta(c.ultima) : '—'} />
          <FilaDato etiqueta="Cliente desde" valor={c.creado_en ? fechaCorta(diaLocal(c.creado_en)) : '—'} separador={!!c.nota} />
          {c.nota ? <FilaDato etiqueta="Nota" valor={c.nota} separador={false} /> : null}
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}

function Cifra({ valor, texto }: { valor: string; texto: string }) {
  return (
    <View className="flex-1 items-center rounded-campo bg-fondo px-s py-m" accessible accessibilityLabel={`${texto}: ${valor}`}>
      <Text className="font-extra text-[19px] text-acento">{valor}</Text>
      <Text className="text-center text-[11.5px] text-gris">{texto}</Text>
    </View>
  );
}

function Accion({ icono, texto, onPress, aviso }: { icono: keyof typeof Ionicons.glyphMap; texto: string; onPress: () => void; aviso?: boolean }) {
  return (
    <Pulsa onPress={onPress} accessibilityLabel={texto} className="flex-1 items-center gap-[6px] rounded-boton bg-superficie py-m shadow-tarjeta">
      <View>
        <IconoMarca icono={icono} tamano={46} />
        {aviso ? (
          <View className="absolute -right-[4px] -top-[4px] h-[18px] w-[18px] items-center justify-center rounded-[9px] border-[2px] border-superficie bg-aviso">
            <Ionicons name="alert" size={11} color={colores.blanco} />
          </View>
        ) : null}
      </View>
      <Text className="font-extra text-[13px] text-tinta">{texto}</Text>
    </Pulsa>
  );
}
