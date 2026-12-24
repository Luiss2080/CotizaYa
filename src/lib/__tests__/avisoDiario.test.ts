import { leerHoraAviso, textoAvisoDiario } from '../avisoDiario';

describe('aviso diario', () => {
  it('sin pendientes invita a cotizar', () => {
    expect(textoAvisoDiario([]).titulo).toBe('Todo al día');
  });
  it('resume lo pendiente sin nombres de clientes', () => {
    const t = textoAvisoDiario([{ tipo: 'vista' }, { tipo: 'vista' }, { tipo: 'por_vencer' }, { tipo: 'sin_respuesta' }, { tipo: 'saldo' }]);
    expect(t.titulo).toBe('Para hoy');
    expect(t.cuerpo).toBe('Tienes 2 cotizaciones vistas, 1 por vencer, 1 sin respuesta y 1 trabajo por cobrar. Toca para ver los avisos.');
  });
  it('una sola clase de aviso', () => {
    expect(textoAvisoDiario([{ tipo: 'saldo' }, { tipo: 'saldo' }]).cuerpo).toBe('Tienes 2 trabajos por cobrar. Toca para ver los avisos.');
  });
  it('la hora guardada se valida', () => {
    expect(leerHoraAviso('8')).toBe(8);
    expect(leerHoraAviso('3')).toBe(19);
    expect(leerHoraAviso(undefined)).toBe(19);
  });
});
