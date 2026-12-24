/** Preguntas frecuentes de la ayuda, agrupadas por tema. */
export type Pregunta = { pregunta: string; respuesta: string };
export type TemaAyuda = { clave: string; titulo: string; icono: 'document-text' | 'checkmark-done' | 'logo-whatsapp' | 'cloud-download' | 'people' | 'wallet'; preguntas: Pregunta[] };

export const AYUDA: TemaAyuda[] = [
  {
    clave: 'cotizar',
    titulo: 'Cotizar',
    icono: 'document-text',
    preguntas: [
      { pregunta: '¿Cómo armo una cotización?', respuesta: 'Toca el botón «Cotizar» de la barra de abajo, elige al cliente, escribe el trabajo y agrega las partidas: materiales y mano de obra. Puedes tomarlas del catálogo o escribirlas a mano. El total se calcula solo.' },
      { pregunta: '¿Si cambio un precio del catálogo se cambian mis cotizaciones?', respuesta: 'No. Cada partida guarda su propia copia de la descripción y el precio. Cambiar un precio del catálogo no altera cotizaciones ya guardadas.' },
      { pregunta: '¿Puedo ajustar el precio solo para un cliente?', respuesta: 'Sí. Después de elegir un ítem del catálogo, toca la partida y cambia la cantidad o el precio: el catálogo no se toca.' },
      { pregunta: '¿Cómo repito una cotización parecida?', respuesta: 'Abre la cotización, toca el botón de tres puntos y elige «Duplicar con fecha de hoy». También puedes mantener presionada la cotización en la lista.' },
    ],
  },
  {
    clave: 'aprobar',
    titulo: 'Enviar y aprobar',
    icono: 'checkmark-done',
    preguntas: [
      { pregunta: '¿Cómo mando la cotización?', respuesta: 'En el detalle toca «Enviar al cliente»: puedes mandar el mensaje por WhatsApp, compartir el PDF con tu logo, copiar el enlace o mostrarle la página en tu teléfono. Si no cargaste un logo, el PDF sale igual con la franja de CotizaYa.' },
      { pregunta: '¿Cómo la aprueba el cliente?', respuesta: 'En la página de la cotización escribe su nombre, firma con el dedo si quiere y toca «Aprobar». Si te responde «ACEPTO» por WhatsApp o te dice que sí en persona, toca «Aprobó» en el detalle y anota su nombre. Queda guardada la fecha y el nombre. Un enlace vencido o ya respondido no se puede aprobar de nuevo.' },
      { pregunta: '¿Qué significa «Vista»?', respuesta: 'Que el cliente abrió la página de la cotización. Ves la fecha y hora de la primera apertura y te llega un solo aviso, aunque la abra varias veces.' },
      { pregunta: '¿Qué pasa cuando vence?', respuesta: 'Pasa a «Vencida» y ya no se puede aprobar. Puedes duplicarla con la fecha de hoy y volver a enviarla.' },
    ],
  },
  {
    clave: 'seguimiento',
    titulo: 'Seguimiento',
    icono: 'logo-whatsapp',
    preguntas: [
      { pregunta: '¿Para qué sirve Seguimiento?', respuesta: 'Muestra las cotizaciones que esperan respuesta, de la más antigua a la más nueva, con los días sin novedad. Toca «Enviar» o «Insistir» para abrir WhatsApp con el mensaje listo; la fecha del contacto se guarda.' },
      { pregunta: '¿Por qué desapareció una cotización de Seguimiento?', respuesta: 'Porque ya fue aprobada o rechazada: una aprobada o rechazada sale de la lista.' },
    ],
  },
  {
    clave: 'cobrar',
    titulo: 'Trabajo y cobros',
    icono: 'wallet',
    preguntas: [
      { pregunta: '¿Cómo registro un anticipo?', respuesta: 'En una cotización aceptada toca «Registrar pago», escribe el monto y el medio (efectivo, QR o transferencia). El saldo es el total menos los pagos y no se acepta un pago mayor al saldo.' },
      { pregunta: '¿Cómo le doy un recibo?', respuesta: 'Cada pago tiene su recibo en PDF con número, monto, medio y saldo pendiente. Tócalo en la lista de pagos y elige «Compartir el recibo en PDF». Al registrar un pago también te lo ofrece.' },
      { pregunta: '¿Cuándo pasa a «Cobrada»?', respuesta: 'Sola, cuando el saldo llega a cero. Si borras un pago vuelve a quedar con saldo.' },
    ],
  },
  {
    clave: 'datos',
    titulo: 'Tus datos',
    icono: 'cloud-download',
    preguntas: [
      { pregunta: '¿Necesito internet?', respuesta: 'No. Todo se guarda en este teléfono. Solo necesitas internet para mandar mensajes por WhatsApp o compartir archivos.' },
      { pregunta: '¿Cómo no pierdo mis cotizaciones si cambio de teléfono?', respuesta: 'En Cuenta, «Respaldo de datos», guarda un archivo cada semana y mándalo a tu correo o a la nube. En el teléfono nuevo lo restauras desde la misma pantalla.' },
    ],
  },
  {
    clave: 'equipo',
    titulo: 'Ayudantes',
    icono: 'people',
    preguntas: [
      { pregunta: '¿Qué puede hacer un ayudante?', respuesta: 'Arma cotizaciones, registra pagos y hace el seguimiento. No cambia precios del catálogo, no borra ni ve las estadísticas: eso queda para el dueño.' },
      { pregunta: 'Olvidé mi contraseña', respuesta: 'Si eres ayudante, pídele al dueño que te ponga una nueva desde «Ayudantes». Si eres el dueño, solo se pueden recuperar los datos con un respaldo.' },
    ],
  },
];

/** Busca en preguntas y respuestas sin importar tildes ni mayúsculas. */
export function buscarAyuda(texto: string, temas: TemaAyuda[] = AYUDA): TemaAyuda[] {
  const limpio = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const q = limpio(texto.trim());
  if (!q) return temas;
  return temas.map((t) => ({ ...t, preguntas: t.preguntas.filter((p) => limpio(p.pregunta + ' ' + p.respuesta).includes(q)) })).filter((t) => t.preguntas.length);
}
