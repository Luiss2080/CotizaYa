# CotizaYa: especificación

Estado: propuesta, aún sin construir.

## Propuesta de valor
Cotizaciones que el cliente aprueba desde un enlace, con seguimiento hasta el cobro.

## Cliente objetivo
Carpinteros, imprentas e instaladores.

## Problema (hipótesis por validar)
Se envían cotizaciones y nadie sabe cuáles se vieron ni a quién insistir.

## Funciones de la primera versión
- Catálogo y clientes
- Cotización en PDF con logo
- Enlace de aprobación para el cliente
- Aviso de cotización abierta
- Lista de seguimiento de pendientes
- Anticipo y saldo

## Datos principales
clientes, catalogo, cotizaciones, items, aperturas, pagos

## Criterios de aceptación
- [ ] El cliente aprueba sin instalar nada
- [ ] Se ve fecha de apertura y aprobación
- [ ] Una aprobada registra anticipo y saldo

## Fuera de alcance
- Facturación fiscal
- Cobro dentro de la app

## Arquitectura
React Native + Expo con SQLite local. Lo que se comparte entre varias personas o dispositivos (enlaces, sincronización, avisos remotos) necesita un servidor, todavía por definir.

## Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.
