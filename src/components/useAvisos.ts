import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { SELECT_COTIZACION, saldoCotizacion, totalDe, type Cotizacion } from '../db/cotizaciones';
import { avisosLeidos } from '../db/negocioDatos';
import { generarAvisos, type Aviso } from '../lib/avisos';
import { hoyISO } from '../lib/format';
import { usePreferencias } from '../ui/preferencias';

export type AvisoConEstado = Aviso & { leido: boolean };

/** Avisos del negocio con su estado de leído, según las preferencias del teléfono. */
export function useAvisos() {
  const db = useSQLiteContext();
  const { diasSinRespuesta, avisarVencer, avisarSaldo } = usePreferencias();
  const [avisos, setAvisos] = useState<AvisoConEstado[] | null>(null);

  const cargar = useCallback(async () => {
    const [lista, leidos] = await Promise.all([db.getAllAsync<Cotizacion>(`SELECT * FROM (${SELECT_COTIZACION}) WHERE estado IN ('pendiente', 'terminada')`), avisosLeidos(db)]);
    const datos = lista.map((c) => ({ ...c, total: totalDe(c), saldo: saldoCotizacion(c) }));
    const r = generarAvisos(datos, hoyISO(), { diasSinRespuesta, avisarVencer, avisarSaldo }).map((a) => ({ ...a, leido: leidos.has(a.clave) }));
    setAvisos(r);
    return r;
  }, [db, diasSinRespuesta, avisarVencer, avisarSaldo]);

  return { avisos, cargar, sinLeer: (avisos ?? []).filter((a) => !a.leido).length };
}
