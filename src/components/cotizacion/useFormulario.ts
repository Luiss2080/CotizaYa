import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';

import { listarCatalogo, type ItemCatalogo } from '../../db/catalogo';
import { listarClientes, type ClienteResumen } from '../../db/clientes';
import { crearCotizacion, editarCotizacion, listarItems, obtenerCotizacion } from '../../db/cotizaciones';
import { leerNegocio } from '../../db/negocio';
import { calcularTotales, generarToken, partidaDesdeCatalogo, validarCotizacion, type Partida } from '../../lib/cotizacion';
import { leerMonto, montoParaCampo, redondear } from '../../lib/format';
import { bytesAleatorios } from '../../lib/hash';

export type ErroresCotizacion = Partial<Record<'cliente' | 'concepto' | 'vigencia' | 'descuento' | 'partidas' | 'general', string>>;

/** Estado y reglas del formulario de cotización (alta y edición), separado de la pantalla. */
export function useFormularioCotizacion(id: number | undefined, clienteInicial: number | undefined) {
  const db = useSQLiteContext();
  const [cargando, setCargando] = useState(true);
  const [bloqueada, setBloqueada] = useState<string | null>(null);
  const [clientes, setClientes] = useState<ClienteResumen[]>([]);
  const [catalogo, setCatalogo] = useState<ItemCatalogo[]>([]);
  const [clienteId, setClienteId] = useState<number | null>(clienteInicial ?? null);
  const [clienteNombre, setClienteNombre] = useState('');
  const [concepto, setConcepto] = useState('');
  const [vigencia, setVigencia] = useState('15');
  const [descuento, setDescuento] = useState('');
  const [notas, setNotas] = useState('');
  const [partidas, setPartidas] = useState<Partida[]>([]);
  const [errores, setErrores] = useState<ErroresCotizacion>({});

  const cargarClientes = useCallback(async () => setClientes(await listarClientes(db)), [db]);

  useEffect(() => {
    (async () => {
      const [lista, items, negocio] = await Promise.all([listarClientes(db), listarCatalogo(db), leerNegocio(db)]);
      setClientes(lista);
      setCatalogo(items);
      if (clienteInicial) setClienteNombre(lista.find((c) => c.id === clienteInicial)?.nombre ?? '');
      if (id == null) setVigencia(String(negocio.vigencia));
      else {
        const [c, guardadas] = await Promise.all([obtenerCotizacion(db, id), listarItems(db, id)]);
        if (!c) setBloqueada('La cotización ya no existe.');
        else {
          if (c.estado !== 'pendiente') setBloqueada('Solo se editan cotizaciones que esperan respuesta. Duplícala para hacer otra versión.');
          setClienteId(c.cliente_id);
          setClienteNombre(c.cliente);
          setConcepto(c.concepto);
          setVigencia(String(c.vigencia_dias));
          setDescuento(c.descuento ? montoParaCampo(c.descuento) : '');
          setNotas(c.notas ?? '');
          setPartidas(guardadas.map(({ tipo, descripcion, cantidad, precio, unidad, catalogo_id }) => ({ tipo, descripcion, cantidad, precio, unidad, catalogo_id })));
        }
      }
      setCargando(false);
    })().catch((e) => {
      console.error(e);
      setBloqueada('No se pudo leer la cotización. Intenta de nuevo.');
      setCargando(false);
    });
  }, [db, id, clienteInicial]);

  /** RP-01: suma 1 a la partida que ya vino de ese ítem o agrega una copia nueva. */
  function agregarDelCatalogo(item: ItemCatalogo) {
    setPartidas((ps) => {
      const i = ps.findIndex((p) => p.catalogo_id === item.id && p.precio === item.precio && p.descripcion === item.nombre);
      if (i < 0) return [...ps, partidaDesdeCatalogo(item)];
      return ps.map((p, k) => (k === i ? { ...p, cantidad: redondear(p.cantidad + 1) } : p));
    });
    setErrores((e) => ({ ...e, partidas: undefined }));
  }

  function guardarPartida(p: Partida, indice: number | null) {
    setPartidas((ps) => (indice == null ? [...ps, p] : ps.map((x, k) => (k === indice ? p : x))));
    setErrores((e) => ({ ...e, partidas: undefined }));
  }

  const quitarPartida = (indice: number) => setPartidas((ps) => ps.filter((_, k) => k !== indice));

  const porcentaje = descuento.trim() ? leerMonto(descuento) : 0;
  const totales = calcularTotales(partidas, Number.isFinite(porcentaje) ? porcentaje : 0);

  /** Valida y guarda; devuelve el id o null si hay errores. */
  async function guardar(usuario: string | null): Promise<number | null> {
    const e = validarCotizacion({ clienteId, concepto, vigencia, descuento, partidas });
    if (e) {
      setErrores({ [e.campo]: e.error });
      return null;
    }
    setErrores({});
    const datos = { clienteId: clienteId!, concepto, vigenciaDias: Number(vigencia), descuento: redondear(porcentaje || 0), notas: notas.trim() || null, partidas };
    if (id != null) {
      await editarCotizacion(db, id, datos);
      return id;
    }
    return crearCotizacion(db, datos, generarToken(bytesAleatorios), usuario);
  }

  return {
    cargando, bloqueada, clientes, catalogo, cargarClientes,
    clienteId, clienteNombre, elegirCliente: (cid: number, nombre: string) => { setClienteId(cid); setClienteNombre(nombre); setErrores((e) => ({ ...e, cliente: undefined })); },
    concepto, setConcepto, vigencia, setVigencia, descuento, setDescuento, notas, setNotas,
    partidas, agregarDelCatalogo, guardarPartida, quitarPartida, totales, porcentaje: Number.isFinite(porcentaje) ? porcentaje : 0,
    errores, setErrores, guardar,
  };
}
