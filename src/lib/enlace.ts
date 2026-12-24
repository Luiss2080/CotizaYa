/** Enlace de la página de aprobación (HU-03): abre `aprobar/<token>` en la app o en la vista web. */
import * as Linking from 'expo-linking';

export const RUTA_APROBAR = 'aprobar';

export function enlaceAprobacion(token: string): string {
  return Linking.createURL(`/${RUTA_APROBAR}/${token}`);
}
