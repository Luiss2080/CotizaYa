import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { Linking } from 'react-native';

import { marcarContacto, saldoCotizacion, totalDe, type Cotizacion } from '../db/cotizaciones';
import { nombreNegocio } from '../db/negocio';
import { textoPlantilla } from '../db/negocioDatos';
import { diasSinRespuesta, numeroCotizacion, venceEl } from '../lib/cotizacion';
import { fechaCorta } from '../lib/fechas';
import { formatearMonto, hoyISO } from '../lib/format';
import { enlaceWhatsApp, llenarPlantilla, motivoSinWhatsApp, normalizarTelefono, type ClavePlantilla } from '../lib/mensajes';
import { enlaceAprobacion } from '../lib/enlace';
import { useDialogos } from './ui';

/**
 * HU-05: escribir al cliente por WhatsApp. Si falta el teléfono explica qué falta; si no, abre
 * WhatsApp con la plantilla llena y guarda la fecha del contacto (último contacto).
 */
export function useWhatsApp(alTerminar?: () => void) {
  const db = useSQLiteContext();
  const { avisar, opciones } = useDialogos();

  const enviar = useCallback(
    async (c: Cotizacion, clave: ClavePlantilla, extra: { monto?: number } = {}) => {
      const motivo = motivoSinWhatsApp({ nombre: c.cliente, telefono: c.telefono });
      if (motivo) {
        void avisar({ titulo: c.telefono ? 'Teléfono no válido' : 'Falta el teléfono', mensaje: motivo, icono: 'call-outline', textoAceptar: 'Entendido' });
        return;
      }
      const texto = llenarPlantilla(await textoPlantilla(db, clave), {
        cliente: c.cliente.split(' ')[0],
        negocio: await nombreNegocio(db),
        numero: numeroCotizacion(c.numero),
        trabajo: c.concepto,
        total: formatearMonto(totalDe(c)),
        vence: fechaCorta(venceEl(c.fecha, c.vigencia_dias)),
        enlace: c.token ? enlaceAprobacion(c.token) : '',
        saldo: formatearMonto(saldoCotizacion(c)),
        monto: extra.monto != null ? formatearMonto(extra.monto) : '',
        dias: String(diasSinRespuesta(c, hoyISO())),
      });
      try {
        await Linking.openURL(enlaceWhatsApp(normalizarTelefono(c.telefono)!, texto));
        await marcarContacto(db, c.id);
        alTerminar?.();
      } catch {
        void avisar({ titulo: 'No se pudo abrir WhatsApp', mensaje: 'Revisa que esté instalado en el teléfono.', tipo: 'error' });
      }
    },
    [db, avisar, alTerminar],
  );

  /** Deja elegir entre enviar la cotización o insistir con amabilidad. */
  const elegir = useCallback(
    (c: Cotizacion) =>
      opciones(
        `Escribir a ${c.cliente.split(' ')[0]}`,
        [
          { icono: 'paper-plane-outline', texto: 'Enviar la cotización', detalle: `${numeroCotizacion(c.numero)} por ${formatearMonto(totalDe(c))}`, onPress: () => void enviar(c, 'envio') },
          { icono: 'chatbubble-ellipses-outline', texto: 'Insistir con amabilidad', detalle: `Sin respuesta hace ${diasSinRespuesta(c, hoyISO())} días`, onPress: () => void enviar(c, 'insistir') },
        ],
        'Se abre WhatsApp con el mensaje listo para enviar',
      ),
    [opciones, enviar],
  );

  return { enviar, elegir };
}
