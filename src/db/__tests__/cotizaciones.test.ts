import { guardarCliente } from '../clientes';
import { aprobarCotizacion, avanzarTrabajo, borrarPago, crearCotizacion, duplicarCotizacion, editarCotizacion, listarItems, obtenerCotizacion, obtenerPorToken, rechazarCotizacion, registrarApertura, registrarPago, saldoCotizacion, totalDe } from '../cotizaciones';
import { guardarItem } from '../catalogo';
import { baseEnMemoria } from '../pruebas/memoria';

const partidas = [
  { tipo: 'material', descripcion: 'Tubo PVC', cantidad: 4, precio: 25, unidad: 'metro' },
  { tipo: 'mano_obra', descripcion: 'Instalación', cantidad: 1, precio: 300, unidad: 'global' },
];

async function base() {
  const db = baseEnMemoria();
  const cliente = await guardarCliente(db, { nombre: 'Marcela', telefono: '71234567', direccion: null, nota: null });
  const id = await crearCotizacion(db, { clienteId: cliente, concepto: 'Baño', vigenciaDias: 15, descuento: 10, notas: null, partidas, fecha: '2026-12-10' }, 'token-1', 'ramiro');
  return { db, id, cliente };
}

describe('cotizaciones en la base', () => {
  it('numera, guarda las partidas y calcula el total con descuento', async () => {
    const { db, id, cliente } = await base();
    const otra = await crearCotizacion(db, { clienteId: cliente, concepto: 'Cocina', vigenciaDias: 7, descuento: 0, notas: null, partidas }, 'token-2', null);
    const c = (await obtenerCotizacion(db, id))!;
    expect(c.numero).toBe(1);
    expect((await obtenerCotizacion(db, otra))!.numero).toBe(2);
    expect(c.subtotal).toBe(400);
    expect(totalDe(c)).toBe(360);
    expect(await listarItems(db, id)).toHaveLength(2);
    expect((await obtenerPorToken(db, 'token-1'))?.id).toBe(id);
  });

  it('RP-01: cambiar el precio del catálogo no altera la partida guardada', async () => {
    const { db, cliente } = await base();
    const item = await guardarItem(db, { nombre: 'Grifo', precio: 180, unidad: 'unidad', tipo: 'material', categoria: 'plomeria' });
    const id = await crearCotizacion(db, { clienteId: cliente, concepto: 'Grifo', vigenciaDias: 15, descuento: 0, notas: null, partidas: [{ tipo: 'material', descripcion: 'Grifo', cantidad: 1, precio: 180, catalogo_id: item }] }, 't3', null);
    await guardarItem(db, { nombre: 'Grifo', precio: 250, unidad: 'unidad', tipo: 'material', categoria: 'plomeria' }, item);
    expect((await listarItems(db, id))[0].precio).toBe(180);
  });

  it('RP-03: una vez aprobada no se puede aprobar ni rechazar de nuevo', async () => {
    const { db, id } = await base();
    await aprobarCotizacion(db, id, 'Marcela Quispe', null, '2026-12-12');
    const c = (await obtenerCotizacion(db, id))!;
    expect(c.estado).toBe('aprobada');
    expect(c.aprobada_por).toBe('Marcela Quispe');
    await expect(aprobarCotizacion(db, id, 'Otra Persona', null, '2026-12-12')).rejects.toThrow(/no se puede aprobar/);
    await expect(rechazarCotizacion(db, id, null, '2026-12-12')).rejects.toThrow();
    await expect(editarCotizacion(db, id, { clienteId: c.cliente_id, concepto: 'x', vigenciaDias: 15, descuento: 0, notas: null, partidas })).rejects.toThrow();
  });

  it('RP-03: un enlace vencido no aprueba', async () => {
    const { db, id } = await base();
    await expect(aprobarCotizacion(db, id, 'Marcela Quispe', null, '2027-01-30')).rejects.toThrow(/Venció/);
  });

  it('RP-04: solo la primera apertura avisa', async () => {
    const { db, id } = await base();
    expect((await registrarApertura(db, id, 'enlace')).avisar).toBe(true);
    expect((await registrarApertura(db, id, 'enlace')).avisar).toBe(false);
    expect((await obtenerCotizacion(db, id))!.aperturas).toBe(2);
  });

  it('RP-06 y paso a cobrada: no acepta más que el saldo y vuelve atrás al borrar un pago', async () => {
    const { db, id } = await base();
    await expect(registrarPago(db, id, { monto: 10, medio: 'efectivo', nota: null, fecha: '2026-12-12', hora: '10:00', usuario: null })).rejects.toThrow(/aceptadas/);
    await aprobarCotizacion(db, id, 'Marcela Quispe', null, '2026-12-12');
    await avanzarTrabajo(db, id, 'en_trabajo');
    const p1 = await registrarPago(db, id, { monto: 160, medio: 'qr', nota: 'Anticipo', fecha: '2026-12-12', hora: '10:00', usuario: null });
    await expect(registrarPago(db, id, { monto: 300, medio: 'efectivo', nota: null, fecha: '2026-12-13', hora: '10:00', usuario: null })).rejects.toThrow(/mayor al saldo/);
    await registrarPago(db, id, { monto: 200, medio: 'efectivo', nota: null, fecha: '2026-12-13', hora: '10:00', usuario: null });
    let c = (await obtenerCotizacion(db, id))!;
    expect(saldoCotizacion(c)).toBe(0);
    expect(c.estado).toBe('cobrada');
    await borrarPago(db, id, p1);
    c = (await obtenerCotizacion(db, id))!;
    expect(c.estado).toBe('en_trabajo');
    expect(saldoCotizacion(c)).toBe(160);
  });

  it('duplicar crea otra pendiente con las mismas partidas', async () => {
    const { db, id } = await base();
    await rechazarCotizacion(db, id, 'Muy caro', '2026-12-12');
    const copia = await duplicarCotizacion(db, id, 'token-copia', null);
    const c = (await obtenerCotizacion(db, copia))!;
    expect(c.estado).toBe('pendiente');
    expect(c.numero).toBe(2);
    expect(await listarItems(db, copia)).toHaveLength(2);
  });
});
