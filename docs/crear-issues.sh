#!/usr/bin/env bash
# Crea los issues del plan de CotizaYa. Ejecutar una sola vez dentro del repo.
set -e
gh issue create --title "[F1-T1] Probar la base en un teléfono" --body "Fase 1: Completar la base. Criterio: Creo y consulto registros en modo avión sin errores. Ver docs/PLANNING.md."
gh issue create --title "[F1-T2] Editar y borrar registros" --body "Fase 1: Completar la base. Criterio: Corrijo o elimino un registro, con confirmación antes de borrar. Ver docs/PLANNING.md."
gh issue create --title "[F2-T1] Catálogo y clientes" --body "Fase 2: Núcleo de la propuesta. Criterio: Armo una cotización eligiendo ítems del catálogo sin volver a escribirlos. Ver docs/PLANNING.md."
gh issue create --title "[F2-T2] Cotización en PDF con logo" --body "Fase 2: Núcleo de la propuesta. Criterio: El PDF muestra logo, cliente, ítems y total correcto. Ver docs/PLANNING.md."
gh issue create --title "[F2-T3] Enlace de aprobación para el cliente" --body "Fase 2: Núcleo de la propuesta. Criterio: El cliente aprueba desde el enlace sin instalar nada. Ver docs/PLANNING.md."
gh issue create --title "[F3-T1] Aviso de cotización abierta" --body "Fase 3: Diferenciador. Criterio: Veo la fecha en que el cliente la abrió. Ver docs/PLANNING.md."
gh issue create --title "[F3-T2] Lista de seguimiento de pendientes" --body "Fase 3: Diferenciador. Criterio: Las cotizaciones sin respuesta aparecen ordenadas por antigüedad. Ver docs/PLANNING.md."
gh issue create --title "[F3-T3] Anticipo y saldo" --body "Fase 3: Diferenciador. Criterio: Una cotización aprobada registra anticipo y muestra el saldo. Ver docs/PLANNING.md."
gh issue create --title "[F4-T1] Piloto con 1 a 3 clientes" --body "Fase 4: Piloto y lanzamiento. Criterio: Usan la app dos semanas y anoto qué falta. Ver docs/PLANNING.md."
gh issue create --title "[F4-T2] APK y release v1.0.0" --body "Fase 4: Piloto y lanzamiento. Criterio: El APK instala y funciona en un teléfono limpio. Ver docs/PLANNING.md."
