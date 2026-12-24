import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaCotizacion } from '../src/components/FilaCotizacion';
import { Text } from '../src/components/Texto';
import { useWhatsApp } from '../src/components/useWhatsApp';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador, useDialogos, VerMas } from '../src/components/ui';
import { duplicarCotizacion, totalDe, type Cotizacion } from '../src/db/cotizaciones';
import { buscarCotizaciones, contarCotizaciones, contarPorFiltro, FILTROS, PAGINA, type FiltroEstado, type Orden } from '../src/db/listados';
import { compartirTexto } from '../src/lib/archivos';
import { generarToken, numeroCotizacion } from '../src/lib/cotizacion';
import { csvCotizaciones } from '../src/lib/documentos';
import { tituloDia } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { bytesAleatorios } from '../src/lib/hash';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';

const esFiltro = (v: unknown): v is FiltroEstado => FILTROS.some((f) => f.valor === v);

/** Lista e historial: chips por estado con contador, buscador, orden, agrupado por día, «Ver más» y CSV. */
export default function Cotizaciones() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { usuario, puede } = useSesion();
  const { opciones, avisar, toast } = useDialogos();
  const { esTablet } = useDiseno();
  const whatsapp = useWhatsApp();
  const param = useLocalSearchParams<{ filtro?: string }>().filtro;
  const hoy = hoyISO();
  const [filtro, setFiltro] = useState<FiltroEstado>(esFiltro(param) ? param : 'todas');
  const [texto, setTexto] = useState('');
  const [buscado, setBuscado] = useState('');
  const [orden, setOrden] = useState<Orden>('recientes');
  const [lista, setLista] = useState<Cotizacion[] | null>(null);
  const [cuenta, setCuenta] = useState<{ cantidad: number; total: number; saldo: number } | null>(null);
  const [contadores, setContadores] = useState<Record<FiltroEstado, number> | null>(null);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [error, setError] = useState(false);
  const [refrescando, setRefrescando] = useState(false);

  // Espera a que dejes de escribir para buscar.
  useEffect(() => {
    const t = setTimeout(() => setBuscado(texto), 250);
    return () => clearTimeout(t);
  }, [texto]);

  const cargar = useCallback(async () => {
    try {
      const b = { filtro, texto: buscado };
      const [primera, c, n] = await Promise.all([buscarCotizaciones(db, { ...b, orden, limite: PAGINA }), contarCotizaciones(db, b), contarPorFiltro(db)]);
      setLista(primera);
      setCuenta(c);
      setContadores(n);
      setError(false);
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, filtro, buscado, orden]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function verMas() {
    if (!lista || cargandoMas) return;
    setCargandoMas(true);
    try {
      const mas = await buscarCotizaciones(db, { filtro, texto: buscado, orden, limite: PAGINA, desde: lista.length });
      setLista((l) => [...(l ?? []), ...mas]);
    } catch {
      void avisar({ titulo: 'No se pudieron traer más cotizaciones', mensaje: 'Intenta de nuevo.', tipo: 'error' });
    } finally {
      setCargandoMas(false);
    }
  }

  const grupos = useMemo(() => {
    const filas = lista ?? [];
    if (orden === 'monto') return [{ dia: null as string | null, filas }];
    const g: { dia: string | null; filas: Cotizacion[] }[] = [];
    for (const c of filas) {
      const ultimo = g[g.length - 1];
      if (ultimo && ultimo.dia === c.fecha) ultimo.filas.push(c);
      else g.push({ dia: c.fecha, filas: [c] });
    }
    return g;
  }, [lista, orden]);

  async function compartir() {
    if (!cuenta?.cantidad) return void avisar({ titulo: 'No hay cotizaciones para compartir', tipo: 'info' });
    // El CSV lleva todo lo filtrado, no solo lo que ya se ve en pantalla.
    const todas = await buscarCotizaciones(db, { filtro, texto: buscado, orden, limite: 100000 });
    try {
      await compartirTexto(`cotizaya-cotizaciones-${hoy}.csv`, csvCotizaciones(todas.map((c) => ({ ...c, total: totalDe(c) }))), 'text/csv');
    } catch (e) {
      void avisar({ titulo: 'No se pudo compartir', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  async function duplicar(c: Cotizacion) {
    const id = await duplicarCotizacion(db, c.id, generarToken(bytesAleatorios), usuario?.nombre ?? null);
    toast({ texto: `Copia de ${numeroCotizacion(c.numero)} creada`, icono: 'copy' });
    router.push(`/cotizacion/${id}`);
  }

  function menu(c: Cotizacion) {
    opciones(`${numeroCotizacion(c.numero)} · ${c.cliente}`, [
      { icono: 'open-outline', texto: 'Abrir', onPress: () => router.push(`/cotizacion/${c.id}`) },
      { icono: 'logo-whatsapp', texto: 'Escribir por WhatsApp', onPress: () => whatsapp.elegir(c) },
      { icono: 'copy-outline', texto: 'Duplicar con fecha de hoy', onPress: () => void duplicar(c) },
      { icono: 'person-outline', texto: 'Ver cliente', onPress: () => router.push(`/cliente/${c.cliente_id}`) },
    ]);
  }

  function menuOrden() {
    opciones('Ordenar', [
      { icono: 'arrow-down', texto: 'Más recientes primero', elegida: orden === 'recientes', onPress: () => setOrden('recientes') },
      { icono: 'arrow-up', texto: 'Más antiguas primero', elegida: orden === 'antiguas', onPress: () => setOrden('antiguas') },
      { icono: 'cash', texto: 'Monto más alto primero', elegida: orden === 'monto', onPress: () => setOrden('monto') },
    ]);
  }

  const encabezado = (
    <EncabezadoApp
      titulo="Cotizaciones"
      subtitulo={cuenta ? (cuenta.cantidad === 1 ? '1 cotización' : `${cuenta.cantidad} cotizaciones`) : 'Todas tus cotizaciones'}
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      acciones={
        <>
          <BotonRedondo icono="swap-vertical" etiqueta="Ordenar" onPress={menuOrden} />
          {puede('ver_reportes') ? <BotonRedondo icono="share-outline" etiqueta="Compartir como CSV" onPress={() => void compartir()} /> : null}
        </>
      }
    />
  );

  const restan = (cuenta?.cantidad ?? 0) - (lista?.length ?? 0);

  return (
    <Pantalla
      encabezado={encabezado}
      barra="cotizaciones"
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
      <Aparece>
        <Hoja className="gap-m">
          <Buscador valor={texto} onCambiar={setTexto} placeholder="Buscar cliente, trabajo o número" />
          <Chips<FiltroEstado> etiqueta="Filtrar por estado" deslizable valor={filtro} onCambiar={setFiltro} opciones={FILTROS.map((f) => ({ ...f, contador: contadores?.[f.valor] }))} />
        </Hoja>
      </Aparece>

      {lista && lista.length > 0 && cuenta ? (
        <Aparece indice={1}>
          <View className="flex-row gap-m">
            <Total etiqueta="Total cotizado" valor={cuenta.total} color="text-tinta" />
            <Total etiqueta="Saldo por cobrar" valor={cuenta.saldo} color="text-deuda dark:text-deuda-claro" />
          </View>
        </Aparece>
      ) : null}

      {error ? (
        <Aviso titulo="No se pudo leer la lista" mensaje="Toca Reintentar o vuelve a abrir la pantalla." icono="cloud-offline-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !lista ? (
        <Cargando filas={6} />
      ) : lista.length === 0 ? (
        <Aviso
          titulo={buscado || filtro !== 'todas' ? 'No hay coincidencias' : 'Todavía no hay cotizaciones'}
          mensaje={buscado || filtro !== 'todas' ? 'Prueba con otro filtro o quita la búsqueda.' : 'Arma tu primera cotización con el botón Cotizar.'}
          imagen={buscado || filtro !== 'todas' ? imagenes.vacios.busqueda : imagenes.vacios.cotizaciones}
          accion={buscado || filtro !== 'todas' ? undefined : 'Nueva cotización'}
          iconoAccion="add-circle"
          onAccion={() => router.push('/cotizacion')}
        />
      ) : (
        grupos.map((g, gi) => (
          <Aparece key={(g.dia ?? 'monto') + gi} indice={gi + 2} className="gap-s">
            {g.dia ? (
              <View className="flex-row items-center justify-between px-xs">
                <Text className="font-extra text-[14px] text-tinta">{tituloDia(g.dia, hoy)}</Text>
                <Text className="text-[12.5px] text-gris">{g.filas.length === 1 ? '1 cotización' : `${g.filas.length} cotizaciones`}</Text>
              </View>
            ) : null}
            <Hoja relleno={12} className={esTablet ? 'flex-row flex-wrap' : ''}>
              {g.filas.map((c, i) => (
                <View key={c.id} className={esTablet ? 'w-1/2 px-s' : ''}>
                  {i > 0 && !(esTablet && i < 2) ? <Separador /> : null}
                  <FilaCotizacion c={c} hoy={hoy} onPress={() => router.push(`/cotizacion/${c.id}`)} onLongPress={() => menu(c)} />
                </View>
              ))}
            </Hoja>
          </Aparece>
        ))
      )}
      {lista && !error ? <VerMas restan={restan} tanda={PAGINA} nombre={['cotización', 'cotizaciones']} cargando={cargandoMas} onPress={() => void verMas()} /> : null}
      {lista && lista.length > 0 ? <Text className="text-center text-[12.5px] text-gris">Mantén presionada una cotización para ver más opciones.</Text> : null}
    </Pantalla>
  );
}

function Total({ etiqueta, valor, color }: { etiqueta: string; valor: number; color: string }) {
  return (
    <Hoja className="flex-1" relleno={14}>
      <Text className="text-[12.5px] text-gris">{etiqueta}</Text>
      <Text className={`font-extra text-[18px] ${color}`} numberOfLines={1} adjustsFontSizeToFit>
        {formatearMonto(valor)}
      </Text>
    </Hoja>
  );
}
