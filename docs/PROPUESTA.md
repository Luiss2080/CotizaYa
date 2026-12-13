# CotizaYa: propuesta comercial

**Propuesta de valor:** Cotizaciones que el cliente aprueba desde un enlace, con seguimiento hasta el cobro.

**Cliente objetivo:** Carpinteros, imprentas e instaladores.

Este documento define las funciones que se van a construir. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## Funciones y criterios de aceptación

### P-01 Catálogo y clientes
- [ ] Armo una cotización eligiendo ítems del catálogo sin volver a escribirlos.

### P-02 Cotización en PDF con logo
- [ ] El PDF muestra logo, cliente, ítems y total correcto.

### P-03 Enlace de aprobación para el cliente
- [ ] El cliente aprueba desde el enlace sin instalar nada.
- Requiere servidor.

### P-04 Aviso de cotización abierta
- [ ] Veo la fecha en que el cliente la abrió.
- Requiere servidor.

### P-05 Lista de seguimiento de pendientes
- [ ] Las cotizaciones sin respuesta aparecen ordenadas por antigüedad.

### P-06 Anticipo y saldo
- [ ] Una cotización aprobada registra anticipo y muestra el saldo.

## Servidor
Necesitan un servidor, todavía por definir: Enlace de aprobación para el cliente, Aviso de cotización abierta. Antes de empezarlas, decidí el servidor y anotá la decisión en PROPUESTA.md.

## Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## Por validar
Que carpinteros, imprentas e instaladores tengan este problema y paguen por resolverlo.
