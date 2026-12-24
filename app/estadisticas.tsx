import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Avatar, Aviso, BarraRanking, BarrasDobles, Cargando, Chips, ContadorMonto, Dona, EncabezadoApp, Hoja, IconoMarca, Leyenda, Pantalla, Pulsa, TituloSeccion } from '../src/components/ui';
import { embudo, porRubro, serieMeses, topClientes, type Embudo, type MesCotizado, type Ranking } from '../src/db/estadisticas';
import { inicioMes, mesCorto, nombreMes, sumarMeses } from '../src/lib/fechas';
import { formatearMonto, hoyISO, montoCorto } from '../src/lib/format';
import { colores } from '../src/theme';
import { nombreCategoria } from '../src/ui/categorias';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';

type Datos = { meses: MesCotizado[]; embudo: Embudo; clientes: Ranking[]; rubros: Ranking[] };

/** Estadísticas (F4-T4): cotizado contra aceptado por mes, tasa de aceptación, mejores clientes y rubros. */
export default function Estadisticas() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { esTablet, anchoUtil } = useDiseno();
  const [rango, setRango] = useState<3 | 6 | 12>(6);
  const [datos, setDatos] = useState<Datos | null>(null);
  const [refrescando, setRefrescando] = useState(false);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    const dia = hoyISO();
    const desde = sumarMeses(inicioMes(dia), -(rango - 1));
    const [meses, e, clientes, rubros] = await Promise.all([serieMeses(db, dia, rango), embudo(db, desde, dia), topClientes(db, desde), porRubro(db, desde)]);
    setDatos({ meses, embudo: e, clientes, rubros });
  }, [db, rango]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const cotizado = datos?.meses.reduce((s, m) => s + m.cotizado, 0) ?? 0;
  const aceptado = datos?.meses.reduce((s, m) => s + m.aceptado, 0) ?? 0;
  const cobrado = datos?.meses.reduce((s, m) => s + m.cobrado, 0) ?? 0;
  const respondidas = datos ? datos.embudo.aceptadas + datos.embudo.rechazadas + datos.embudo.vencidas : 0;
  const tasa = respondidas ? Math.round(((datos?.embudo.aceptadas ?? 0) / respondidas) * 100) : null;
  const mitad = esTablet ? anchoCelda(anchoUtil, 2) : undefined;

  const encabezado = <EncabezadoApp titulo="Estadísticas" subtitulo="Cómo van tus cotizaciones" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;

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
      <Aparece>
        <Hoja relleno={12}>
          <Chips<3 | 6 | 12> etiqueta="Período" valor={rango} onCambiar={setRango} opciones={[{ valor: 3, texto: '3 meses' }, { valor: 6, texto: '6 meses' }, { valor: 12, texto: '12 meses' }]} />
        </Hoja>
      </Aparece>
      {!datos ? (
        <Cargando filas={4} />
      ) : datos.embudo.total === 0 && cobrado === 0 ? (
        <Aviso titulo="Todavía no hay datos" mensaje="Cuando hagas cotizaciones, aquí verás cuánto cotizas, cuánto te aceptan y cuánto cobras." imagen={imagenes.vacios.reporte} accion="Nueva cotización" iconoAccion="add-circle" onAccion={() => router.push('/cotizacion')} />
      ) : (
        <>
          <View className="flex-row flex-wrap gap-m">
            <Resumen indice={0} icono="document-text" etiqueta={`Cotizado en ${rango} meses`} valor={cotizado} />
            <Resumen indice={1} icono="checkmark-done" etiqueta="Aceptado" valor={aceptado} oscuro />
            <Resumen indice={2} icono="wallet" etiqueta="Cobrado" valor={cobrado} />
            <Resumen indice={3} icono="trending-up" etiqueta="Tasa de aceptación" texto={tasa == null ? 'Sin respuestas' : `${tasa} %`} oscuro />
          </View>

          <Aparece indice={2}>
            <Hoja className="gap-m">
              <TituloSeccion titulo="Cotizado y aceptado por mes" subtitulo={`De ${nombreMes(datos.meses[0].mes)} a hoy`} />
              <BarrasDobles
                datos={datos.meses.map((m) => ({ etiqueta: mesCorto(m.mes), a: m.cotizado, b: m.aceptado, resaltada: m.mes.slice(0, 7) === hoy.slice(0, 7) }))}
                colorA={colores.claro}
                colorB={colores.primario}
                describir={(d) => `${d.etiqueta}: cotizado ${formatearMonto(d.a)}, aceptado ${formatearMonto(d.b)}`}
                alto={esTablet ? 200 : 150}
              />
              <View className="flex-row justify-center gap-l">
                <Leyenda color={colores.claro} texto={`Cotizado ${montoCorto(cotizado)}`} />
                <Leyenda color={colores.primario} texto={`Aceptado ${montoCorto(aceptado)}`} />
              </View>
            </Hoja>
          </Aparece>

          <View className={esTablet ? 'flex-row gap-l' : 'gap-l'}>
            <Aparece indice={3} style={mitad ? { width: mitad } : undefined}>
              <Hoja className="gap-m" curva>
                <TituloSeccion titulo="Respuesta de los clientes" subtitulo={`${datos.embudo.total} cotizaciones en el período`} />
                <View className="items-center">
                  <Dona
                    centro={tasa == null ? '—' : `${tasa} %`}
                    subtitulo="aceptadas"
                    porciones={[
                      { clave: 'a', texto: 'Aceptadas', valor: datos.embudo.aceptadas, color: colores.primario },
                      { clave: 'e', texto: 'Esperando', valor: datos.embudo.esperando, color: pal.aviso },
                      { clave: 'r', texto: 'Rechazadas', valor: datos.embudo.rechazadas, color: pal.peligro },
                      { clave: 'v', texto: 'Vencidas', valor: datos.embudo.vencidas, color: pal.gris },
                    ]}
                  />
                </View>
                {[
                  ['Aceptadas', datos.embudo.aceptadas, colores.primario],
                  ['Esperando respuesta', datos.embudo.esperando, pal.aviso],
                  ['Rechazadas', datos.embudo.rechazadas, pal.peligro],
                  ['Vencidas sin respuesta', datos.embudo.vencidas, pal.gris],
                ].map(([t, v, c]) => (
                  <View key={String(t)} className="flex-row items-center justify-between">
                    <Leyenda color={String(c)} texto={String(t)} />
                    <Text className="font-extra text-[14px] text-tinta">{String(v)}</Text>
                  </View>
                ))}
              </Hoja>
            </Aparece>

            <Aparece indice={4} style={mitad ? { width: mitad } : undefined}>
              <Hoja className="gap-m">
                <TituloSeccion titulo="Mejores clientes" subtitulo="Por monto aceptado" />
                {datos.clientes.length === 0 ? (
                  <Text className="text-[14px] text-gris">Todavía no hay cotizaciones aceptadas en el período.</Text>
                ) : (
                  datos.clientes.map((c, i) => (
                    <Pulsa key={c.clave} onPress={() => router.push(`/cliente/${c.id}`)} accessibilityLabel={`${c.texto}, ${formatearMonto(c.valor)}`} className="gap-[6px]">
                      <View className="flex-row items-center gap-m">
                        <Avatar nombre={c.texto} tamano={36} />
                        <Text className="flex-1 font-extra text-[14.5px] text-tinta" numberOfLines={1}>
                          {c.texto}
                        </Text>
                        <Text className="font-extra text-[14.5px] text-acento">{formatearMonto(c.valor)}</Text>
                      </View>
                      <BarraRanking fraccion={c.valor / datos.clientes[0].valor} retraso={i * 80} color={colores.primario} />
                    </Pulsa>
                  ))
                )}
              </Hoja>
            </Aparece>
          </View>

          {datos.rubros.length ? (
            <Aparece indice={5}>
              <Hoja className="gap-m">
                <TituloSeccion titulo="Lo que más te aceptan" subtitulo="Por rubro del catálogo" />
                {datos.rubros.map((r, i) => (
                  <View key={r.clave} className="gap-[6px]" accessible accessibilityLabel={`${nombreCategoria(r.texto)}: ${formatearMonto(r.valor)}`}>
                    <View className="flex-row justify-between">
                      <Text className="font-negrita text-[14px] text-tinta">{nombreCategoria(r.texto)}</Text>
                      <Text className="font-extra text-[14px] text-tinta">{formatearMonto(r.valor)}</Text>
                    </View>
                    <BarraRanking fraccion={r.valor / datos.rubros[0].valor} retraso={i * 80} color={colores.claro} />
                  </View>
                ))}
              </Hoja>
            </Aparece>
          ) : null}
        </>
      )}
    </Pantalla>
  );
}

function Resumen({ indice, icono, etiqueta, valor, texto, oscuro }: { indice: number; icono: 'document-text' | 'checkmark-done' | 'wallet' | 'trending-up'; etiqueta: string; valor?: number; texto?: string; oscuro?: boolean }) {
  const { esTablet, anchoUtil } = useDiseno();
  const ancho = anchoCelda(anchoUtil, esTablet ? 4 : 2, 12);
  return (
    <Aparece indice={indice} style={{ width: ancho }}>
      <Hoja className="gap-s" relleno={14}>
        <IconoMarca icono={icono} tamano={40} variante={oscuro ? 'oscuro' : 'marca'} />
        {valor != null ? <ContadorMonto valor={valor} className="font-extra text-[18px] text-tinta" numberOfLines={1} adjustsFontSizeToFit /> : <Text className="font-extra text-[18px] text-tinta">{texto}</Text>}
        <Text className="text-[12.5px] text-gris" numberOfLines={2}>
          {etiqueta}
        </Text>
      </Hoja>
    </Aparece>
  );
}
