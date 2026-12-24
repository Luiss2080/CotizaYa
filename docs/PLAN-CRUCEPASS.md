# Plan CrucePass — CotizaYa

App de cotizaciones, recibos y cobros para oficios (plomeros, electricistas, carpinteros, imprentas, instaladores),
sin conexión (Expo SDK 58 + expo-router + expo-sqlite + NativeWind), con la fórmula visual de CrucePass y el color
índigo de su marca (`#6366F1` / `#4338CA`).

## Roles
- **Dueño del negocio** (`dueno`): todo, incluido catálogo de precios, datos del negocio, ayudantes, respaldo y
  estadísticas.
- **Ayudante** (`ayudante`): arma cotizaciones, registra pagos y hace el seguimiento; no cambia precios del catálogo ni
  la configuración.

## Pantallas
| Ruta | Pantalla | Historia / origen |
|---|---|---|
| `login` | Acceso con «Acceso rápido de prueba» y «Síguenos en redes» | Fórmula CrucePass |
| `registro` | Registrar un negocio nuevo (dueño) | Fórmula CrucePass |
| `bienvenida` | Bienvenida de 3 pasos con «Saltar» | BRIEF4 |
| `index` | Inicio: por cobrar, pendientes, aceptadas, accesos rápidos y actividad | Lista principal |
| `cotizaciones` | Lista e historial con chips de estado, buscador, orden, agrupado por fecha y marca «Vista» | Lista, HU-04 |
| `cotizacion` | Alta y edición con partidas de materiales y mano de obra, selector del catálogo, descuento y vigencia | Alta, F1-T4, HU-01 |
| `cotizacion/[id]` | Detalle: partidas, totales, estado, aperturas, PDF, compartir, copiar enlace, aprobar, pasar a trabajo, pagos | Detalle, HU-02..06 |
| `aprobar/[token]` | Página de la cotización para el cliente: ver, aprobar con nombre y firma, o rechazar | HU-03, HU-04 |
| `pago` | Registrar anticipo o pago (monto, medio, fecha, nota) con recibo PDF | HU-06 |
| `seguimiento` | Pendientes sin respuesta de la más antigua a la más nueva, con WhatsApp | HU-05 |
| `clientes`, `cliente`, `cliente/[id]` | Clientes: lista con favoritos, alta/edición y ficha con sus cotizaciones | HU-01 |
| `catalogo`, `item` | Catálogo de precios por rubro y tipo (material / mano de obra), alta y edición | HU-01 |
| `negocio` | Ajustes del negocio: nombre, logo, teléfono, condiciones, vigencia y numeración | HU-02 |
| `plantillas` | Mensajes de WhatsApp para enviar y para insistir | HU-05 |
| `estadisticas` | Gráficos: cotizado y aceptado por mes, tasa de aceptación, cobrado y por cobrar, rubros | BRIEF4 |
| `avisos` | Notificaciones: vistas por el cliente, por vencer, sin respuesta, saldo de trabajos terminados | BRIEF4, HU-04 |
| `ajustes` | Cuenta: perfil con avatar, seguridad, accesos a todo lo demás y cerrar sesión | BRIEF4 |
| `preferencias` | Tema Claro / Oscuro / Sistema, tamaño de letra y avisos | BRIEF5 |
| `usuarios` | Ayudantes del negocio | Roles |
| `respaldo` | Exportar e importar la base (archivo con fecha) | F4-T2 |
| `ayuda`, `reclamos`, `acerca` | Preguntas frecuentes, soporte con seguimiento y versión | BRIEF4 |

## Funciones
- Partidas con tipo (material o mano de obra), cantidad, unidad y precio; subtotales por tipo, descuento y total
  calculados en `src/lib/` (RB-05) y copiados del catálogo sin enlazar el precio (RP-01).
- Estados: pendiente → aprobada (trabajo aceptado) → en trabajo → terminada → cobrada (sola cuando el saldo llega a 0);
  rechazada; vencida cuando pasa la vigencia sin respuesta.
- PDF de cotización (logo, cliente, partidas, total, vigencia y condiciones) y recibo de cada pago con expo-print y
  compartir con expo-sharing; sin logo usa la franja de la marca (RP-02).
- Enlace con token largo y vencimiento, aprobación con nombre y fecha; un enlace vencido o respondido no se vuelve a
  aprobar (RP-03). Aperturas registradas una vez por sesión de lectura; el aviso sale una sola vez (RP-04).
- Seguimiento con WhatsApp (`Linking`) que guarda el último contacto; aprobadas y rechazadas salen (RP-05).
- Pagos con medio (efectivo, QR, transferencia, otro), sin pasar del saldo (RP-06), con «Deshacer».
- Duplicar cotización, borrar con confirmación, buscar, filtrar y ordenar; respaldo y restauración.
- Tema oscuro, tamaño de letra, responsive celular y tablet, animaciones que respetan «reducir movimiento».
