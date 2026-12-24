import { csvCotizaciones, escapar, htmlCotizacion, htmlRecibo, type DatosPdfCotizacion } from '../documentos';

const negocio = { nombre: 'Instalaciones <Choque>', telefono: '+591 71234567', direccion: null, condiciones: '50 % de anticipo', logo: null };

const cotizacion: DatosPdfCotizacion = {
  negocio,
  numero: 12,
  cliente: { nombre: 'Marcela Quispe', telefono: null, direccion: 'Av. Blanco Galindo' },
  concepto: 'Cambio de grifería',
  fecha: '2026-12-10',
  vigenciaDias: 15,
  estado: 'pendiente',
  descuento: 10,
  partidas: [
    { tipo: 'material', descripcion: 'Grifo monocomando', cantidad: 2, precio: 180, unidad: 'unidad' },
    { tipo: 'mano_obra', descripcion: 'Instalación', cantidad: 1, precio: 240, unidad: 'global' },
  ],
  notas: null,
  aprobada: null,
};

describe('documentos', () => {
  it('escapa el texto del usuario', () => {
    expect(escapar('<b>"Ana" & Cía</b>')).toBe('&lt;b&gt;&quot;Ana&quot; &amp; Cía&lt;/b&gt;');
  });

  it('arma la cotización con materiales, mano de obra, descuento y vigencia', () => {
    const html = htmlCotizacion(cotizacion, '2026-12-21');
    expect(html).toContain('Instalaciones &lt;Choque&gt;');
    expect(html).toContain('COT-0012');
    expect(html).toContain('Materiales');
    expect(html).toContain('Mano de obra');
    expect(html).toContain('Bs 360,00');
    expect(html).toContain('Descuento (10 %)');
    expect(html).toContain('Bs 540,00');
    expect(html).toContain('25/12/2026');
    expect(html).toContain('50 % de anticipo');
  });

  it('RP-02: sin logo el PDF sale igual, con la franja de marca si existe', () => {
    expect(htmlCotizacion(cotizacion, '2026-12-21')).not.toContain('alt="Logo"');
    expect(htmlCotizacion(cotizacion, '2026-12-21', 'data:image/png;base64,AAA')).toContain('class="marca"');
    const conLogo = htmlCotizacion({ ...cotizacion, negocio: { ...negocio, logo: 'data:image/png;base64,BBB' } }, '2026-12-21', 'data:x');
    expect(conLogo).toContain('alt="Logo"');
    expect(conLogo).not.toContain('class="marca"');
  });

  it('la aceptada lleva quién la aprobó', () => {
    const html = htmlCotizacion({ ...cotizacion, estado: 'aprobada', aprobada: { por: 'Marcela Quispe', en: '2026-12-12', firma: null } }, '2026-12-21');
    expect(html).toContain('Aceptada por <strong>Marcela Quispe</strong> el 12/12/2026');
  });

  it('el recibo muestra lo pagado antes y el saldo', () => {
    const html = htmlRecibo({ negocio, recibo: 3, cotizacion: 12, cliente: 'Marcela', concepto: 'Grifería', fecha: '2026-12-20', hora: '10:30', monto: 200, medio: 'qr', nota: null, total: 540, pagadoAntes: 270 }, '2026-12-21');
    expect(html).toContain('REC-0003');
    expect(html).toContain('QR');
    expect(html).toContain('Bs 270,00');
    expect(html).toContain('Bs 70,00');
  });

  it('exporta el CSV con punto y coma y comillas cuando hace falta', () => {
    const csv = csvCotizaciones([{ numero: 1, fecha: '2026-12-01', cliente: 'Rojas; Ana', concepto: 'Pintura', estado: 'aprobada', total: 500, pagado: 200 }]);
    const [cabecera, fila] = csv.replace('\uFEFF', '').split('\r\n');
    expect(cabecera).toBe('Número;Fecha;Cliente;Trabajo;Estado;Total;Pagado;Saldo');
    expect(fila).toBe('COT-0001;01/12/2026;"Rojas; Ana";Pintura;Aceptada;500,00;200,00;300,00');
  });
});
