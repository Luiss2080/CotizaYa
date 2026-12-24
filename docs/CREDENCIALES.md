# Credenciales de prueba

Las cuentas de demostración se crean solas la primera vez que se abre la app en modo desarrollo (`__DEV__`). En el login, la fila **«Acceso rápido de prueba»** completa el usuario y la contraseña con un toque (no entra sola: después se toca **Iniciar sesión**). Esa fila no aparece en la versión publicada.

| Usuario | Contraseña | Nombre | Rol | Negocio | Para probar |
|---|---|---|---|---|---|
| `ramiro` | `cotiza123` | Ramiro Choque | Dueño | Instalaciones Choque (con datos) | Todo: cotizaciones con partidas, PDF, envío, aprobación con firma, seguimiento, pagos y recibos, catálogo, negocio, estadísticas, mensajes, ayudantes y respaldo |
| `lucia` | `cotiza123` | Lucía Paz | Ayudante | Instalaciones Choque (con datos) | Lo que puede un ayudante: cotizar, cobrar, dar seguimiento y agregar clientes (sin borrar, catálogo, negocio ni estadísticas) |
| `diego` | `cotiza123` | Diego Salvatierra | Dueño | Carpintería El Roble (vacío) | Los estados vacíos y el primer uso |

Cada negocio guarda sus datos en su propia base local (`cotizaya-demo.db`, `cotizaya-vacia.db`); las cuentas están en `cotizaya-cuentas.db`. Un negocio creado desde **Crear negocio** empieza vacío con su dueño.

## Ver la app

```bash
npm install
npm run web        # Expo web en http://localhost:8093 (react-native-web, solo para probar)
npx expo start     # Expo Go en Android/iOS
```
