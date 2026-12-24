import type { SQLiteDatabase } from 'expo-sqlite';

import { calcularTotales } from '../lib/cotizacion';
import { CATALOGO_SUGERIDO, CLIENTES_DEMO, COTIZACIONES_DEMO, aleatorio, firmaDemo, TIENDAS_DEMO } from '../lib/demo';
import { sumarDias } from '../lib/fechas';
import { hoyISO, redondear } from '../lib/format';
import { guardarNegocio } from './negocio';

/** Fecha y hora ISO a N días de hoy, con una hora de trabajo. */
const momento = (hoy: string, dias: number, hora: string) => `${sumarDias(hoy, -dias)}T${hora}:00.000Z`;

/**
 * Siembra el negocio de demostración: catálogo, 10 clientes y 14 cotizaciones en todos los estados
 * (esperando, vistas, vencida, aceptada con anticipo, en trabajo, terminada con saldo, cobradas y
 * rechazadas). Las fechas se calculan desde hoy, así los datos se ven siempre actuales.
 */
export async function sembrarDemo(db: SQLiteDatabase, hoy: string = hoyISO()): Promise<void> {
  const ya = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM clientes');
  if ((ya?.n ?? 0) > 0) return;
  const r = aleatorio(20261224);
  const hora = () => `${String(8 + Math.floor(r() * 10)).padStart(2, '0')}:${String(Math.floor(r() * 60)).padStart(2, '0')}`;

  await db.withTransactionAsync(async () => {
    await guardarNegocio(db, {
      nombre: TIENDAS_DEMO.demo,
      telefono: '+591 712 34500',
      direccion: 'Calle Warnes 145, Santa Cruz',
      condiciones: 'Anticipo del 50 % para comprar materiales y el saldo al terminar el trabajo.\nGarantía de 3 meses en la mano de obra.',
      logo: null,
      vigencia: 15,
    });

    const catalogo: number[] = [];
    for (const p of CATALOGO_SUGERIDO) {
      catalogo.push((await db.runAsync('INSERT INTO catalogo (nombre, precio, unidad, tipo, categoria) VALUES (?, ?, ?, ?, ?)', p.nombre, p.precio, p.unidad, p.tipo, p.categoria)).lastInsertRowId);
    }
    const clientes: number[] = [];
    for (const c of CLIENTES_DEMO) {
      clientes.push(
        (await db.runAsync('INSERT INTO clientes (nombre, telefono, direccion, nota, favorito, creado_en) VALUES (?, ?, ?, ?, ?, ?)', c.nombre, c.telefono, c.direccion, c.nota ?? null, c.favorito ? 1 : 0, sumarDias(hoy, -90)))
          .lastInsertRowId,
      );
    }

    let numero = 0;
    let recibo = 0;
    // De la más vieja a la más nueva, así la numeración sigue el orden de las fechas.
    const orden = [...COTIZACIONES_DEMO].sort((a, b) => b.hace - a.hace);
    for (const [i, c] of orden.entries()) {
      numero += 1;
      const fecha = sumarDias(hoy, -c.hace);
      const aprobada = c.estado !== 'pendiente' && c.estado !== 'rechazada';
      const res = await db.runAsync(
        `INSERT INTO cotizaciones (cliente_id, concepto, fecha, estado, numero, vigencia_dias, descuento, notas, token, aprobada_en, aprobada_por, firma,
          rechazada_en, motivo_rechazo, ultimo_contacto, vista_avisada, trabajo_inicio, trabajo_fin, creado_por, actualizado_en)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        clientes[c.cliente], c.concepto, fecha, c.estado, numero, c.vigencia, c.descuento ?? 0, c.notas ?? null,
        `demo${String(numero).padStart(4, '0')}${Math.floor(r() * 1e9).toString(36)}`,
        aprobada ? momento(hoy, c.hace - 2, hora()) : null,
        aprobada ? CLIENTES_DEMO[c.cliente].nombre : null,
        aprobada && i % 2 === 0 ? firmaDemo(i * 31) : null,
        c.estado === 'rechazada' ? momento(hoy, c.hace - 3, hora()) : null,
        c.estado === 'rechazada' ? 'Consiguió otro presupuesto' : null,
        c.contacto != null ? momento(hoy, c.contacto, hora()) : null,
        c.vista ? 1 : 0,
        ['en_trabajo', 'terminada', 'cobrada'].includes(c.estado) ? momento(hoy, c.hace - 4, '08:30') : null,
        ['terminada', 'cobrada'].includes(c.estado) ? momento(hoy, Math.max(c.hace - 12, 1), '17:00') : null,
        r() < 0.7 ? 'Ramiro Choque' : 'Lucía Paz',
        momento(hoy, Math.max(c.hace - 2, 0), hora()),
      );
      const id = res.lastInsertRowId;
      const partidas = c.partidas.map(([k, cantidad]) => ({ ...CATALOGO_SUGERIDO[k], cantidad, catalogo_id: catalogo[k] }));
      for (const [orden2, p] of partidas.entries()) {
        await db.runAsync(
          'INSERT INTO items (cotizacion_id, tipo, descripcion, cantidad, precio, unidad, catalogo_id, orden) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          id, p.tipo, p.nombre, p.cantidad, p.precio, p.unidad, p.catalogo_id, orden2,
        );
      }
      if (c.vista) {
        for (let v = 0; v < c.vista[1]; v++) await db.runAsync('INSERT INTO aperturas (cotizacion_id, fecha, origen) VALUES (?, ?, ?)', id, momento(hoy, c.vista[0] - (v ? 1 : 0) * Math.min(v, c.vista[0]), hora()), 'enlace');
      }
      const total = calcularTotales(partidas, c.descuento ?? 0).total;
      let pagado = 0;
      for (const [j, [dias, fraccion, medio]] of (c.pagos ?? []).entries()) {
        recibo += 1;
        const ultimo = j === (c.pagos?.length ?? 0) - 1 && c.estado === 'cobrada';
        const monto = ultimo ? redondear(total - pagado) : redondear(Math.round((total * fraccion) / 10) * 10);
        pagado = redondear(pagado + monto);
        await db.runAsync(
          'INSERT INTO pagos (cotizacion_id, monto, fecha, hora, medio, nota, numero, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          id, monto, sumarDias(hoy, -dias), hora(), medio, j === 0 ? 'Anticipo' : null, recibo, 'Ramiro Choque',
        );
      }
    }
  });
}
