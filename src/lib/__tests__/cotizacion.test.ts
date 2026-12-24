import { calcularTotales, debeAvisarApertura, diasSinRespuesta, estadoTrasPagos, estadoVisible, generarToken, numeroCotizacion, ordenarSeguimiento, partidaDesdeCatalogo, puedeResponder, saldoDe, siguientePaso, validarCotizacion, validarNombreAprobacion, validarPago, validarPartida } from '../cotizacion';

describe('cotización (lógica pura)', () => {
  it('RB-05: separa materiales y mano de obra y aplica el descuento', () => {
    const t = calcularTotales([{ tipo: 'material', cantidad: 3, precio: 12.5 }, { tipo: 'mano_obra', cantidad: 2, precio: 100 }], 10);
    expect(t).toEqual({ materiales: 37.5, manoObra: 200, subtotal: 237.5, descuento: 23.75, total: 213.75 });
  });

  it('RP-01: la partida copia nombre, precio y unidad del catálogo', () => {
    expect(partidaDesdeCatalogo({ id: 4, nombre: 'Cable 2,5 mm', precio: 6, unidad: 'metro', tipo: 'material' }, 10)).toEqual({ tipo: 'material', descripcion: 'Cable 2,5 mm', cantidad: 10, precio: 6, unidad: 'metro', catalogo_id: 4 });
  });

  it('valida partidas y cotizaciones', () => {
    expect(validarPartida({ tipo: 'material', descripcion: '', cantidad: '1', precio: '5' })).toMatchObject({ campo: 'descripcion' });
    expect(validarPartida({ tipo: 'material', descripcion: 'Codo', cantidad: '0', precio: '5' })).toMatchObject({ campo: 'cantidad' });
    expect(validarPartida({ tipo: 'material', descripcion: 'Codo', cantidad: '2,5', precio: '5' })).toMatchObject({ partida: { cantidad: 2.5 } });
    const base = { clienteId: 1, concepto: 'Baño', vigencia: '15', descuento: '', partidas: [{ tipo: 'material', descripcion: 'x', cantidad: 1, precio: 1 }] };
    expect(validarCotizacion(base)).toBeNull();
    expect(validarCotizacion({ ...base, clienteId: null })).toMatchObject({ campo: 'cliente' });
    expect(validarCotizacion({ ...base, partidas: [] })).toMatchObject({ campo: 'partidas' });
    expect(validarCotizacion({ ...base, vigencia: '0' })).toMatchObject({ campo: 'vigencia' });
    expect(validarCotizacion({ ...base, descuento: '120' })).toMatchObject({ campo: 'descuento' });
  });

  it('vencida se calcula con la vigencia', () => {
    const c = { estado: 'pendiente', fecha: '2026-12-01', vigencia_dias: 15 };
    expect(estadoVisible(c, '2026-12-16')).toBe('pendiente');
    expect(estadoVisible(c, '2026-12-17')).toBe('vencida');
    expect(estadoVisible({ ...c, estado: 'cobrada' }, '2027-03-01')).toBe('cobrada');
  });

  it('RP-03: vencida o respondida no se puede aprobar', () => {
    expect(puedeResponder({ estado: 'pendiente', fecha: '2026-12-01', vigencia_dias: 15 }, '2026-12-05').ok).toBe(true);
    expect(puedeResponder({ estado: 'aprobada', fecha: '2026-12-01', vigencia_dias: 15 }, '2026-12-05').ok).toBe(false);
    expect(puedeResponder({ estado: 'pendiente', fecha: '2026-12-01', vigencia_dias: 15 }, '2026-12-30')).toMatchObject({ ok: false });
    expect(validarNombreAprobacion('A')).not.toBeNull();
    expect(validarNombreAprobacion('Ana Rojas')).toBeNull();
  });

  it('RP-04: solo la primera apertura avisa', () => {
    expect(debeAvisarApertura(0, false)).toBe(true);
    expect(debeAvisarApertura(1, false)).toBe(false);
    expect(debeAvisarApertura(0, true)).toBe(false);
  });

  it('seguimiento: días sin respuesta y orden de la más antigua', () => {
    expect(diasSinRespuesta({ fecha: '2026-12-01', ultimo_contacto: null }, '2026-12-06')).toBe(5);
    expect(diasSinRespuesta({ fecha: '2026-12-01', ultimo_contacto: '2026-12-05T10:00:00Z' }, '2026-12-06')).toBe(1);
    const l = ordenarSeguimiento([{ id: 2, fecha: '2026-12-05', estado: 'pendiente' }, { id: 1, fecha: '2026-12-01', estado: 'pendiente' }, { id: 3, fecha: '2026-11-01', estado: 'aprobada' }]);
    expect(l.map((c) => c.id)).toEqual([1, 2]);
  });

  it('RP-06: el pago no puede pasar del saldo; con saldo 0 queda cobrada', () => {
    expect(validarPago('100', 50, 'aprobada')).toMatchObject({ error: expect.stringMatching(/mayor al saldo/) });
    expect(validarPago('50', 50, 'aprobada')).toEqual({ monto: 50 });
    expect(validarPago('10', 50, 'pendiente')).toMatchObject({ error: expect.any(String) });
    expect(saldoDe(100, [{ monto: 30 }, { monto: 20.5 }])).toBe(49.5);
    expect(estadoTrasPagos('terminada', 0, '2026-12-01')).toBe('cobrada');
    expect(estadoTrasPagos('cobrada', 10, '2026-12-01')).toBe('terminada');
    expect(estadoTrasPagos('cobrada', 10, null, '2026-12-01')).toBe('en_trabajo');
    expect(siguientePaso('aprobada')?.estado).toBe('en_trabajo');
    expect(siguientePaso('cobrada')).toBeNull();
  });

  it('números y token', () => {
    expect(numeroCotizacion(12)).toBe('COT-0012');
    const token = generarToken((n) => new Uint8Array(n).map((_, i) => i * 7));
    expect(token).toHaveLength(32);
    expect(token).toMatch(/^[a-z2-9]+$/);
  });
});
