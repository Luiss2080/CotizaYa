# Estado del código

## Ya funciona
- Listado y alta de cotización: `app/index.tsx`, `app/nuevo.tsx`.
- Detalle con ítems, anticipos y pagos y "saldo por cobrar": `app/detalle/[id].tsx`.
- Validación de formularios con pruebas: `src/lib/modelo.ts`.
- Tablas en `src/db/schema.ts`; formularios y consultas en `src/config.ts`.

Falta probarlo en un teléfono o emulador. Todavía no se puede editar ni borrar.

## Siguiente (ver [PLAN.md](PLAN.md))
- [ ] Editar y borrar registros
- [ ] Catálogo para elegir ítems
- [ ] Cotización en PDF con logo
- [ ] Enlace de aprobación (necesita servidor)
- [ ] Aviso de cotización abierta
- [ ] Lista de seguimiento

## Cómo empezar
```bash
npm install
npx expo start
```
