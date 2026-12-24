/** HTML de los PDF (cotización y recibo) y CSV de las cotizaciones. Sin dependencias: se prueba en Jest. */
import { calcularTotales, importePartida, numeroCotizacion, numeroRecibo, textoEstado, textoMedio, venceEl, type Partida } from './cotizacion';
import { fechaCorta } from './fechas';
import { formatearMonto } from './format';

export const escapar = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const ESTILO = `
  body { font-family: -apple-system, 'Segoe UI', Roboto, sans-serif; color: #0f172a; margin: 0; padding: 28px; }
  .banda { display: flex; align-items: center; gap: 16px; background: linear-gradient(90deg, #4338ca, #6366f1); color: #fff; border-radius: 18px; padding: 18px 22px; }
  .banda img { width: 64px; height: 64px; object-fit: contain; border-radius: 14px; background: #fff; }
  .banda h1 { margin: 0; font-size: 22px; } .banda p { margin: 4px 0 0; opacity: .92; font-size: 13px; }
  .marca { width: 100%; height: 60px; object-fit: cover; object-position: right; margin-top: 8px; }
  h2 { font-size: 15px; border-left: 4px solid #6366f1; padding-left: 8px; margin: 22px 0 8px; }
  .dos { display: flex; gap: 24px; } .dos > div { flex: 1; font-size: 13px; line-height: 1.5; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { text-align: left; color: #64748b; font-weight: 600; border-bottom: 1px solid #e2e8f0; padding: 6px 4px; }
  td { border-bottom: 1px solid #f1f5f9; padding: 7px 4px; } td.n, th.n { text-align: right; }
  .grupo td { background: #e0e7ff; font-weight: 700; color: #3730a3; }
  .linea { display: flex; justify-content: space-between; font-size: 13px; padding: 4px 18px; }
  .total { display: flex; justify-content: space-between; background: #e0e7ff; border-radius: 999px; padding: 10px 18px; margin-top: 8px; font-weight: 800; font-size: 16px; }
  .nota { font-size: 12px; color: #334155; white-space: pre-line; }
  .firma { margin-top: 18px; font-size: 12px; color: #334155; } .firma img { height: 70px; display: block; }
  .pie { margin-top: 26px; color: #64748b; font-size: 11px; text-align: center; }
  .chip { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; background: #e0e7ff; color: #3730a3; }
`;

function pagina(titulo: string, cuerpo: string, generado: string): string {
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${escapar(titulo)}</title><style>${ESTILO}</style></head><body>${cuerpo}<p class="pie">Generado con CotizaYa el ${fechaCorta(generado)}. Documento sin valor fiscal.</p></body></html>`;
}

export type DatosNegocio = { nombre: string; telefono: string | null; direccion: string | null; condiciones: string | null; logo: string | null };

/** RP-02: con logo va la imagen del negocio; sin logo, la franja de la marca (o nada), y el PDF sale igual. */
function banda(n: DatosNegocio, subtitulo: string, marca: string | null): string {
  const logo = n.logo ? `<img src="${escapar(n.logo)}" alt="Logo">` : '';
  const contacto = [n.telefono, n.direccion].filter(Boolean).map((t) => escapar(t!)).join(' · ');
  return `<div class="banda">${logo}<div><h1>${escapar(n.nombre)}</h1><p>${escapar(subtitulo)}${contacto ? `<br>${contacto}` : ''}</p></div></div>${!n.logo && marca ? `<img class="marca" src="${escapar(marca)}" alt="">` : ''}`;
}

export type DatosPdfCotizacion = {
  negocio: DatosNegocio;
  numero: number;
  cliente: { nombre: string; telefono: string | null; direccion: string | null };
  concepto: string;
  fecha: string;
  vigenciaDias: number;
  estado: string;
  descuento: number;
  partidas: Partida[];
  notas: string | null;
  aprobada: { por: string; en: string; firma: string | null } | null;
};

function filas(partidas: Partida[], tipo: string, titulo: string): string {
  const lista = partidas.filter((p) => p.tipo === tipo);
  if (!lista.length) return '';
  const cuerpo = lista
    .map((p) => `<tr><td>${escapar(p.descripcion)}</td><td class="n">${String(p.cantidad).replace('.', ',')}${p.unidad ? ` ${escapar(p.unidad)}` : ''}</td><td class="n">${formatearMonto(p.precio)}</td><td class="n">${formatearMonto(importePartida(p))}</td></tr>`)
    .join('');
  return `<tr class="grupo"><td colspan="4">${titulo}</td></tr>${cuerpo}`;
}

export function htmlCotizacion(d: DatosPdfCotizacion, generado: string, marca: string | null = null): string {
  const t = calcularTotales(d.partidas, d.descuento);
  const num = numeroCotizacion(d.numero);
  const cuerpo = `
    ${banda(d.negocio, `Cotización ${num} · ${fechaCorta(d.fecha)}`, marca)}
    <div class="dos"><div><h2>Cliente</h2><strong>${escapar(d.cliente.nombre)}</strong>${d.cliente.telefono ? `<br>${escapar(d.cliente.telefono)}` : ''}${d.cliente.direccion ? `<br>${escapar(d.cliente.direccion)}` : ''}</div>
    <div><h2>Trabajo</h2>${escapar(d.concepto)}<br>Válida hasta el <strong>${fechaCorta(venceEl(d.fecha, d.vigenciaDias))}</strong> (${d.vigenciaDias} días)<br><span class="chip">${escapar(textoEstado(d.estado))}</span></div></div>
    <h2>Detalle</h2>
    <table><tr><th>Descripción</th><th class="n">Cantidad</th><th class="n">Precio</th><th class="n">Importe</th></tr>${filas(d.partidas, 'material', 'Materiales')}${filas(d.partidas, 'mano_obra', 'Mano de obra')}</table>
    <div class="linea"><span>Materiales</span><span>${formatearMonto(t.materiales)}</span></div>
    <div class="linea"><span>Mano de obra</span><span>${formatearMonto(t.manoObra)}</span></div>
    ${t.descuento > 0 ? `<div class="linea"><span>Descuento (${String(d.descuento).replace('.', ',')} %)</span><span>-${formatearMonto(t.descuento)}</span></div>` : ''}
    <div class="total"><span>Total</span><span>${formatearMonto(t.total)}</span></div>
    ${d.notas ? `<h2>Notas</h2><p class="nota">${escapar(d.notas)}</p>` : ''}
    ${d.negocio.condiciones ? `<h2>Condiciones</h2><p class="nota">${escapar(d.negocio.condiciones)}</p>` : ''}
    ${d.aprobada ? `<div class="firma">${d.aprobada.firma ? `<img src="${escapar(d.aprobada.firma)}" alt="Firma">` : ''}Aceptada por <strong>${escapar(d.aprobada.por)}</strong> el ${fechaCorta(d.aprobada.en)}</div>` : ''}`;
  return pagina(`Cotización ${num} ${d.cliente.nombre}`, cuerpo, generado);
}

export type DatosRecibo = {
  negocio: DatosNegocio;
  recibo: number;
  cotizacion: number;
  cliente: string;
  concepto: string;
  fecha: string;
  hora: string | null;
  monto: number;
  medio: string;
  nota: string | null;
  total: number;
  pagadoAntes: number;
};

export function htmlRecibo(d: DatosRecibo, generado: string, marca: string | null = null): string {
  const saldo = Math.max(0, d.total - d.pagadoAntes - d.monto);
  const cuerpo = `
    ${banda(d.negocio, `Recibo ${numeroRecibo(d.recibo)} · ${fechaCorta(d.fecha)}${d.hora ? ` ${d.hora}` : ''}`, marca)}
    <h2>Recibí de</h2><p><strong>${escapar(d.cliente)}</strong></p>
    <h2>Por</h2><p>${escapar(d.concepto)} (cotización ${numeroCotizacion(d.cotizacion)})</p>
    <div class="total"><span>Monto recibido</span><span>${formatearMonto(d.monto)}</span></div>
    <div class="linea"><span>Medio de pago</span><span>${escapar(textoMedio(d.medio))}</span></div>
    <div class="linea"><span>Total del trabajo</span><span>${formatearMonto(d.total)}</span></div>
    <div class="linea"><span>Pagado antes</span><span>${formatearMonto(d.pagadoAntes)}</span></div>
    <div class="linea"><strong>Saldo pendiente</strong><strong>${formatearMonto(saldo)}</strong></div>
    ${d.nota ? `<p class="nota">Nota: ${escapar(d.nota)}</p>` : ''}`;
  return pagina(`Recibo ${numeroRecibo(d.recibo)} ${d.cliente}`, cuerpo, generado);
}

const celda = (v: string | number) => {
  const t = String(v);
  return /[";\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};

export type FilaCsv = { numero: number; fecha: string; cliente: string; concepto: string; estado: string; total: number; pagado: number };

/** CSV con punto y coma (Excel en español) y decimales con coma. */
export function csvCotizaciones(filasCsv: FilaCsv[]): string {
  const num = (n: number) => n.toFixed(2).replace('.', ',');
  const lineas = [['Número', 'Fecha', 'Cliente', 'Trabajo', 'Estado', 'Total', 'Pagado', 'Saldo'].join(';')];
  for (const f of filasCsv) lineas.push([numeroCotizacion(f.numero), fechaCorta(f.fecha), f.cliente, f.concepto, textoEstado(f.estado), num(f.total), num(f.pagado), num(f.total - f.pagado)].map(celda).join(';'));
  return '\uFEFF' + lineas.join('\r\n');
}
