# Estado del código

## Ya funciona (probado en la vista web, celular y tablet, claro y oscuro)
- Cuentas locales (dueño y ayudantes) con contraseña cifrada, una base por negocio y datos de demostración.
- Cotizaciones con partidas de materiales y mano de obra, descuento, vigencia y notas: `app/cotizacion.tsx`.
- Lista con buscador, filtros, orden, totales y CSV: `app/cotizaciones.tsx`. Detalle con avance en 5 pasos,
  firma, partidas y pagos: `app/cotizacion/[id].tsx`.
- Catálogo de precios con rubros y catálogo sugerido; los cambios de precio no tocan lo ya cotizado (RP-01).
- PDF de la cotización con logo (o sin él, RP-02) y recibo PDF de cada pago: `src/lib/documentos.ts`.
- Página de aprobación `app/aprobar/[token].tsx` (aprobar con nombre y firma, rechazar con motivo; RP-03) y
  registro de la primera apertura con aviso único (RP-04).
- Seguimiento de pendientes con WhatsApp (RP-05), pagos con anticipo y saldo (RP-06) y paso automático a Cobrada.
- Avisos, estadísticas, clientes con favoritos, mensajes de WhatsApp editables, ayuda, reclamos, respaldo,
  preferencias (tema, tamaño de letra, aviso diario) y bienvenida de 3 pasos.

Auditoría y cumplimiento de cada documento: [AUDITORIA.md](AUDITORIA.md). Guía: [GUIA-DE-USO.md](GUIA-DE-USO.md).

## Siguiente (ver [PLAN.md](PLAN.md))
- [x] Editar y borrar registros
- [x] Catálogo para elegir ítems
- [x] Cotización en PDF con logo
- [x] Enlace de aprobación (en el teléfono del negocio; desde el del cliente necesita servidor)
- [x] Aviso de cotización abierta
- [x] Lista de seguimiento
- [ ] Probar en un teléfono Android real (Expo Go, modo avión, permisos, compartir y WhatsApp) — necesita un teléfono
- [ ] APK, piloto y release v1.0.0 — los hace el usuario

## Cómo empezar
```bash
npm install
npx expo start
```
