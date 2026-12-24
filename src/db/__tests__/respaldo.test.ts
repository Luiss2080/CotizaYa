import { crearRespaldo, leerRespaldo, MENSAJE_ARCHIVO_INVALIDO, restaurarRespaldo, resumenRespaldo } from '../../lib/respaldo';
import { guardarCliente, listarClientes } from '../clientes';
import { aprobarCotizacion, crearCotizacion, listarItems, registrarPago } from '../cotizaciones';
import { baseEnMemoria } from '../pruebas/memoria';

const partidas = [{ tipo: 'material', descripcion: 'Cerámica', cantidad: 10, precio: 85, unidad: 'm²' }];

describe('respaldo y restauración', () => {
  it('lo respaldado vuelve igual en una base limpia', async () => {
    const db = baseEnMemoria();
    const cliente = await guardarCliente(db, { nombre: 'Rosa', telefono: '71234567', direccion: null, nota: null });
    const id = await crearCotizacion(db, { clienteId: cliente, concepto: 'Piso', vigenciaDias: 15, descuento: 0, notas: null, partidas }, 'tok-r', 'ramiro');
    await aprobarCotizacion(db, id, 'Rosa', null);
    await registrarPago(db, id, { monto: 300, medio: 'efectivo', nota: null, fecha: '2026-12-20', hora: '10:00', usuario: 'ramiro' });

    const texto = JSON.stringify(await crearRespaldo(db, 'demo'));
    const r = leerRespaldo(texto);
    expect(resumenRespaldo(r)).toMatchObject({ clientes: 1, cotizaciones: 1, pagos: 1 });

    const limpia = baseEnMemoria();
    await restaurarRespaldo(limpia, r);
    expect((await listarClientes(limpia)).map((c) => c.nombre)).toEqual(['Rosa']);
    expect(await listarItems(limpia, id)).toHaveLength(1);
  });

  it('rechaza archivos que no son respaldos', () => {
    expect(() => leerRespaldo('no es json')).toThrow(MENSAJE_ARCHIVO_INVALIDO);
    expect(() => leerRespaldo(JSON.stringify({ formato: 'otra-app', tablas: {} }))).toThrow(MENSAJE_ARCHIVO_INVALIDO);
    expect(() => leerRespaldo(JSON.stringify({ formato: 'cotizaya-respaldo', version: 99, tablas: {} }))).toThrow(/versión más nueva/);
  });
});
