import { guardarCliente, listarClientes, vaciarDatos } from '../clientes';
import { aprobarCotizacion, crearCotizacion, marcarContacto, registrarPago } from '../cotizaciones';
import { buscarCotizaciones, contarCotizaciones, contarPorFiltro, listarSeguimiento, resumenInicio } from '../listados';
import { crearReclamo, listarReclamos } from '../negocioDatos';
import { baseEnMemoria } from '../pruebas/memoria';

const partida = (precio: number) => [{ tipo: 'material', descripcion: 'Material', cantidad: 1, precio }];

describe('listados y volumen', () => {
  it('1.000 cotizaciones: busca, cuenta y pagina rápido', async () => {
    const db = baseEnMemoria();
    const clientes: number[] = [];
    for (let i = 1; i <= 50; i++) clientes.push(await guardarCliente(db, { nombre: `Cliente ${i}`, telefono: null, direccion: null, nota: null }));
    for (let i = 1; i <= 1000; i++) {
      await crearCotizacion(db, { clienteId: clientes[i % 50], concepto: i % 2 ? 'Pintura de fachada' : 'Plomería', vigenciaDias: 15, descuento: 0, notas: null, partidas: partida(100 + i), fecha: '2026-12-20' }, `t${i}`, null);
    }
    const inicio = Date.now();
    const pagina = await buscarCotizaciones(db, { filtro: 'todas', texto: 'pintura', orden: 'recientes', limite: 40 }, '2026-12-21');
    const cuenta = await contarCotizaciones(db, { filtro: 'todas', texto: 'pintura' }, '2026-12-21');
    const clientesResumen = await listarClientes(db);
    expect(Date.now() - inicio).toBeLessThan(3000);
    expect(pagina).toHaveLength(40);
    expect(cuenta.cantidad).toBe(500);
    expect(clientesResumen).toHaveLength(50);
    expect((await buscarCotizaciones(db, { filtro: 'todas', texto: 'COT-0007', orden: 'recientes', limite: 40 }, '2026-12-21'))[0].numero).toBe(7);
  }, 60000);

  it('RP-05: el seguimiento muestra solo las que esperan, la más antigua primero', async () => {
    const db = baseEnMemoria();
    const k = await guardarCliente(db, { nombre: 'Ana', telefono: null, direccion: null, nota: null });
    const vieja = await crearCotizacion(db, { clienteId: k, concepto: 'A', vigenciaDias: 30, descuento: 0, notas: null, partidas: partida(100), fecha: '2026-12-01' }, 'a', null);
    const nueva = await crearCotizacion(db, { clienteId: k, concepto: 'B', vigenciaDias: 30, descuento: 0, notas: null, partidas: partida(200), fecha: '2026-12-15' }, 'b', null);
    const aprobada = await crearCotizacion(db, { clienteId: k, concepto: 'C', vigenciaDias: 30, descuento: 0, notas: null, partidas: partida(300), fecha: '2026-12-10' }, 'c', null);
    await aprobarCotizacion(db, aprobada, 'Ana Rojas', null, '2026-12-11');
    await marcarContacto(db, nueva);
    const lista = await listarSeguimiento(db);
    expect(lista.map((c) => c.id)).toEqual([vieja, nueva]);
    expect(lista[1].ultimo_contacto).not.toBeNull();
  });

  it('cuenta por filtro y arma el resumen del Inicio', async () => {
    const db = baseEnMemoria();
    const k = await guardarCliente(db, { nombre: 'Ana', telefono: null, direccion: null, nota: null });
    const a = await crearCotizacion(db, { clienteId: k, concepto: 'A', vigenciaDias: 30, descuento: 0, notas: null, partidas: partida(500), fecha: '2026-12-01' }, 'a', null);
    await crearCotizacion(db, { clienteId: k, concepto: 'B', vigenciaDias: 5, descuento: 0, notas: null, partidas: partida(100), fecha: '2026-11-01' }, 'b', null);
    await aprobarCotizacion(db, a, 'Ana Rojas', null, '2026-12-02');
    await registrarPago(db, a, { monto: 200, medio: 'qr', nota: null, fecha: '2026-12-03', hora: '09:00', usuario: null });
    const n = await contarPorFiltro(db, '2026-12-21');
    expect(n.todas).toBe(2);
    expect(n.vencida).toBe(1);
    expect(n.por_cobrar).toBe(1);
    const r = await resumenInicio(db, '2026-12-21');
    expect(r.porCobrar).toBe(300);
    expect(r.cobradoMes).toBe(200);
  });

  it('vaciar datos borra clientes, cotizaciones y reclamos', async () => {
    const db = baseEnMemoria();
    const k = await guardarCliente(db, { nombre: 'Ana', telefono: null, direccion: null, nota: null });
    await crearCotizacion(db, { clienteId: k, concepto: 'A', vigenciaDias: 30, descuento: 0, notas: null, partidas: partida(100) }, 'a', null);
    await crearReclamo(db, { tema: 'Prueba', detalle: 'Detalle' });
    await vaciarDatos(db);
    expect(await listarClientes(db)).toHaveLength(0);
    expect(await listarReclamos(db)).toHaveLength(0);
    expect((await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM items'))?.n).toBe(0);
  });
});
