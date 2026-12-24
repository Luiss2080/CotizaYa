import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { useSesion } from '../../auth';
import { aprobarCotizacion, avanzarTrabajo, borrarCotizacion, borrarPago, duplicarCotizacion, rechazarCotizacion, registrarPago, type Cotizacion, type Pago } from '../../db/cotizaciones';
import { generarToken, numeroCotizacion, numeroRecibo, puedeResponder, siguientePaso } from '../../lib/cotizacion';
import { enlaceAprobacion } from '../../lib/enlace';
import { formatearMonto, hoyISO } from '../../lib/format';
import { bytesAleatorios } from '../../lib/hash';
import { useDialogos } from '../ui';
import { usePdf } from '../usePdf';
import { useWhatsApp } from '../useWhatsApp';

/** Acciones del detalle de una cotización; cada una recarga la pantalla al terminar. */
export function useAccionesDetalle(c: Cotizacion | null, recargar: () => Promise<void>) {
  const db = useSQLiteContext();
  const { usuario, puede } = useSesion();
  const { avisar, confirmar, opciones, toast } = useDialogos();
  const pdf = usePdf();
  const whatsapp = useWhatsApp();
  const hoy = hoyISO();

  const fallo = (titulo: string) => (e: unknown) => void avisar({ titulo, mensaje: e instanceof Error ? e.message : 'Intenta de nuevo.', tipo: 'error' });

  async function enviar() {
    if (!c) return;
    await whatsapp.enviar(c, 'envio');
    await recargar();
  }

  async function copiarEnlace() {
    if (!c) return;
    await Clipboard.setStringAsync(enlaceAprobacion(c.token ?? ''));
    toast({ texto: 'Enlace copiado', icono: 'link' });
  }

  function compartir() {
    if (!c) return;
    opciones('Enviar la cotización', [
      { icono: 'logo-whatsapp', texto: 'Por WhatsApp, con el enlace', detalle: c.telefono ? undefined : 'El cliente no tiene celular', onPress: () => void enviar() },
      { icono: 'document-text-outline', texto: 'Compartir el PDF', onPress: () => void pdf.cotizacion(c) },
      { icono: 'link-outline', texto: 'Copiar el enlace para el cliente', onPress: () => void copiarEnlace() },
      { icono: 'phone-portrait-outline', texto: 'Mostrarle la página en este teléfono', onPress: () => router.push(`/aprobar/${c.token}?origen=presencial`) },
    ]);
  }

  /** HU-03 en persona: valida vigencia y estado antes de abrir la hoja (RP-03). */
  async function poderResponder(): Promise<boolean> {
    if (!c) return false;
    const r = puedeResponder(c, hoy);
    if (!r.ok) await avisar({ titulo: 'No se puede responder', mensaje: r.motivo, tipo: 'info' });
    return r.ok;
  }

  async function aprobar(nombre: string, firma: string | null) {
    if (!c) return;
    try {
      await aprobarCotizacion(db, c.id, nombre, firma, hoy);
      toast({ texto: `${numeroCotizacion(c.numero)} aceptada`, icono: 'checkmark-done' });
      await recargar();
    } catch (e) {
      fallo('No se pudo aprobar')(e);
    }
  }

  async function rechazar(motivo: string | null) {
    if (!c) return;
    try {
      await rechazarCotizacion(db, c.id, motivo, hoy);
      toast({ texto: 'Marcada como rechazada', icono: 'close-circle' });
      await recargar();
    } catch (e) {
      fallo('No se pudo guardar')(e);
    }
  }

  async function avanzar() {
    const paso = c && siguientePaso(c.estado);
    if (!c || !paso) return;
    await avanzarTrabajo(db, c.id, paso.estado as 'en_trabajo' | 'terminada');
    toast({ texto: paso.estado === 'en_trabajo' ? 'Trabajo en curso' : 'Trabajo terminado', icono: paso.estado === 'en_trabajo' ? 'construct' : 'flag' });
    await recargar();
  }

  async function duplicar() {
    if (!c) return;
    const id = await duplicarCotizacion(db, c.id, generarToken(bytesAleatorios), usuario?.nombre ?? null);
    toast({ texto: 'Copia creada con fecha de hoy', icono: 'copy' });
    router.replace(`/cotizacion/${id}`);
  }

  async function borrar() {
    if (!c) return;
    const ok = await confirmar({
      titulo: `¿Borrar ${numeroCotizacion(c.numero)}?`,
      mensaje: `¿Seguro que quieres borrarla? Esta acción no se puede deshacer.${c.pagado > 0 ? ` Se borran también sus pagos (${formatearMonto(c.pagado)}).` : ''}`,
      icono: 'trash-outline',
      textoAceptar: 'Borrar',
      peligro: true,
    });
    if (!ok) return;
    await borrarCotizacion(db, c.id);
    toast({ texto: 'Cotización borrada', icono: 'trash' });
    if (router.canGoBack()) router.back();
    else router.replace('/cotizaciones');
  }

  function menuPago(p: Pago) {
    if (!c) return;
    opciones(`${numeroRecibo(p.numero)} · ${formatearMonto(p.monto)}`, [
      { icono: 'receipt-outline', texto: 'Compartir el recibo en PDF', onPress: () => void pdf.recibo(c, p) },
      ...(puede('borrar_pago')
        ? [
            {
              icono: 'trash-outline' as const,
              texto: 'Borrar este pago',
              peligro: true,
              onPress: () => void (async () => {
                if (!(await confirmar({ titulo: '¿Borrar este pago?', mensaje: 'El saldo vuelve a subir. Puedes deshacerlo enseguida.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true }))) return;
                await borrarPago(db, c.id, p.id);
                await recargar();
                // Deshacer: vuelve a registrar el mismo pago (nuevo número de recibo).
                toast({
                  texto: 'Pago borrado',
                  icono: 'trash',
                  accion: {
                    texto: 'Deshacer',
                    onPress: () =>
                      void registrarPago(db, c.id, { monto: p.monto, medio: p.medio, nota: p.nota, fecha: p.fecha, hora: p.hora ?? '00:00', usuario: p.registrado_por }).then(recargar),
                  },
                });
              })(),
            },
          ]
        : []),
    ]);
  }

  return { compartir, enviar, copiarEnlace, poderResponder, aprobar, rechazar, avanzar, duplicar, borrar, menuPago, pdf, whatsapp };
}
