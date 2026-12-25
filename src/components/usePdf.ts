import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';

import { listarItems, listarPagos, totalDe, type Cotizacion, type Pago } from '../db/cotizaciones';
import { obtenerCliente } from '../db/clientes';
import { leerNegocio } from '../db/negocio';
import { compartirPdf, imagenParaPdf } from '../lib/archivos';
import { numeroCotizacion, numeroRecibo } from '../lib/cotizacion';
import { htmlCotizacion, htmlRecibo } from '../lib/documentos';
import { firmaADataUri } from '../lib/firma';
import { mostrarTelefono } from '../lib/mensajes';
import { diaLocal } from '../lib/format';
import { imagenes } from '../ui/imagenes';
import { useDialogos } from './ui';

/** HU-02: genera y comparte el PDF de la cotización o el recibo de un pago, con logo o sin él (RP-02). */
export function usePdf() {
  const db = useSQLiteContext();
  const { avisar } = useDialogos();

  const negocio = useCallback(async () => {
    const n = await leerNegocio(db);
    return { datos: { nombre: n.nombre, telefono: n.telefono ? mostrarTelefono(n.telefono) : null, direccion: n.direccion, condiciones: n.condiciones, logo: n.logo }, marca: n.logo ? null : await imagenParaPdf(imagenes.marcaPdf) };
  }, [db]);

  const fallo = useCallback((e: unknown) => void avisar({ titulo: 'No se pudo generar el PDF', mensaje: e instanceof Error ? e.message : 'Intenta de nuevo.', tipo: 'error' }), [avisar]);

  const cotizacion = useCallback(
    async (c: Cotizacion) => {
      try {
        const [n, partidas, cliente] = await Promise.all([negocio(), listarItems(db, c.id), obtenerCliente(db, c.cliente_id)]);
        const html = htmlCotizacion(
          {
            negocio: n.datos,
            numero: c.numero,
            cliente: { nombre: c.cliente, telefono: c.telefono ? mostrarTelefono(c.telefono) : null, direccion: cliente?.direccion ?? null },
            concepto: c.concepto,
            fecha: c.fecha,
            vigenciaDias: c.vigencia_dias,
            estado: c.estado,
            descuento: c.descuento,
            partidas,
            notas: c.notas,
            aprobada: c.aprobada_en && c.aprobada_por ? { por: c.aprobada_por, en: diaLocal(c.aprobada_en), firma: firmaADataUri(c.firma) } : null,
          },
          new Date().toISOString().slice(0, 10),
          n.marca,
        );
        await compartirPdf(html, `Cotización ${numeroCotizacion(c.numero)}`);
      } catch (e) {
        fallo(e);
      }
    },
    [db, negocio, fallo],
  );

  const recibo = useCallback(
    async (c: Cotizacion, pago: Pago) => {
      try {
        const [n, pagos] = await Promise.all([negocio(), listarPagos(db, c.id)]);
        // Lo pagado antes de este recibo: los pagos anteriores por fecha y número.
        const antes = pagos.filter((p) => p.numero < pago.numero).reduce((s, p) => s + p.monto, 0);
        const html = htmlRecibo(
          { negocio: n.datos, recibo: pago.numero, cotizacion: c.numero, cliente: c.cliente, concepto: c.concepto, fecha: pago.fecha, hora: pago.hora, monto: pago.monto, medio: pago.medio, nota: pago.nota, total: totalDe(c), pagadoAntes: antes },
          new Date().toISOString().slice(0, 10),
          n.marca,
        );
        await compartirPdf(html, `Recibo ${numeroRecibo(pago.numero)}`);
      } catch (e) {
        fallo(e);
      }
    },
    [db, negocio, fallo],
  );

  return { cotizacion, recibo };
}
