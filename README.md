<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de CotizaYa" />
  <h1>CotizaYa</h1>
  <p><b>Cotizaciones que el cliente aprueba desde un enlace, con seguimiento hasta el cobro.</b></p>
  <img src="https://img.shields.io/badge/estado-en%20desarrollo-orange?style=for-the-badge" alt="Estado: en desarrollo" />
  <img src="https://img.shields.io/badge/Expo-58-000020?style=for-the-badge&logo=expo" alt="Expo 58" />
  <img src="https://img.shields.io/badge/React_Native-0.88-20232A?style=for-the-badge&logo=react" alt="React Native 0.88" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/tests-78%20pasan-339933?style=for-the-badge&logo=jest&logoColor=white" alt="78 pruebas con Jest, todas en verde" />
  <img src="https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white" alt="CI con GitHub Actions" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite" />
  <img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia MIT" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/CotizaYa" alt="Último commit" />
  <img src="https://img.shields.io/badge/PRs-bienvenidos-brightgreen.svg" alt="PRs bienvenidos" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

**CotizaYa** es una app para Android, iOS y web (Expo + React Native) que ayuda a carpinteros, instaladores, electricistas, plomeros e imprentas a **cotizar, conseguir la aprobación del cliente y cobrar**, todo sin conexión: los datos quedan en el teléfono, en SQLite. Incluye cuentas locales (dueño y ayudantes), una base por negocio, catálogo de precios, PDF con logo, página de aprobación con firma, seguimiento por WhatsApp, pagos con recibo y estadísticas. **No** es todavía una app publicada: no hay servidor ni sincronización, y aún no se probó en un teléfono real (ver [limitaciones](#-lo-que-todavía-no-existe)).

## 🎬 Vista rápida

<p align="center">
  <img src="docs/screenshots/inicio.png" width="85%" alt="Inicio de CotizaYa con el saldo por cobrar de Instalaciones Choque, accesos a cotizar, cobrar, clientes, catálogo, estadísticas y negocio, lo que espera respuesta y la actividad reciente" />
</p>

<sub>Capturas reales de la app ejecutada en su versión web (`npm run web`) con los datos de demostración, Chromium headless: 1440×900 las de escritorio y 390×844 (×2) las móviles.</sub>

| Cotizaciones con filtros | Detalle de una cotización |
|---|---|
| <img src="docs/screenshots/cotizaciones.png" alt="Lista de 14 cotizaciones agrupadas por fecha, con buscador, pestañas por estado con conteo y totales cotizado y por cobrar" /> | <img src="docs/screenshots/detalle.png" alt="Detalle de la cotización COT-0010 con partidas de materiales y mano de obra, avance en cinco pasos, saldo por cobrar y pago de anticipo con recibo" /> |
| **Nueva cotización** | **Catálogo de precios** |
| <img src="docs/screenshots/nuevo.png" alt="Formulario de nueva cotización con cliente, trabajo, vigencia, descuento, notas y partidas del catálogo o a mano" /> | <img src="docs/screenshots/catalogo.png" alt="Catálogo de 32 ítems de materiales y mano de obra con buscador, filtros por tipo y por rubro y precios en Bs" /> |
| **Clientes** | **Estadísticas** |
| <img src="docs/screenshots/clientes.png" alt="Clientes con favoritos, filtros, saldo por cobrar y cantidad de cotizaciones aceptadas" /> | <img src="docs/screenshots/estadisticas.png" alt="Estadísticas con cotizado, aceptado, cobrado, tasa de aceptación, gráfico por mes, respuesta de los clientes y mejores clientes" /> |

**Versión móvil (390×844)**

| Inicio | Detalle de cotización | Seguimiento |
|---|---|---|
| <img src="docs/screenshots/movil-inicio.png" width="260" alt="Inicio en celular con el saldo por cobrar, cifras del mes y accesos rápidos" /> | <img src="docs/screenshots/movil-detalle.png" width="260" alt="Detalle de cotización en celular con cliente, total, saldo, avance y botones Registrar pago y Compartir el PDF" /> | <img src="docs/screenshots/movil-seguimiento.png" width="260" alt="Seguimiento en celular con las cotizaciones sin respuesta, días transcurridos y botón de WhatsApp" /> |

Flujo principal:

```text
Crear negocio o entrar → Cotizar (cliente + partidas del catálogo) → Compartir PDF o enlace por WhatsApp
   → el cliente abre la página de aprobación (/aprobar/:token): firma y aprueba, o rechaza con motivo
   → Aceptada → En trabajo → Terminada → registrar anticipo y pagos (recibo PDF) → Cobrada
   → Seguimiento de pendientes · Avisos · Estadísticas
```

## ✨ Características

| Característica | Detalle |
|---|---|
| Cuentas y negocios | Dueño y ayudantes con contraseña cifrada (hash), una base SQLite por negocio, «Crear negocio», «Recordarme» y bienvenida de 3 pasos. Los ayudantes no pueden borrar ni tocar catálogo, negocio o estadísticas. |
| Cotizaciones | Partidas de materiales y mano de obra, descuento, vigencia, notas, duplicado y borrado con confirmación; lista con buscador, filtros por estado con conteo, orden, totales y exportación a CSV. |
| Catálogo de precios | Rubros (plomería, electricidad, carpintería, pintura, albañilería, instalación, imprenta), búsqueda, pausa y catálogo sugerido. Cambiar un precio no altera lo ya cotizado. |
| PDF y recibos | Cotización en PDF con logo (o sin él) y recibo PDF por cada pago, desde `expo-print` y `expo-sharing`. |
| Aprobación del cliente | Página `/aprobar/:token` con aprobación por nombre y firma, rechazo con motivo y respuesta «ACEPTO»; registra la primera apertura y avisa una sola vez. Hoy funciona en el teléfono del negocio. |
| Seguimiento | Pendientes con días sin respuesta, plazo configurable y mensaje de WhatsApp editable. |
| Pagos | Anticipo y saldo por cotización, recibo por pago y paso automático a «Cobrada». |
| Clientes | Ficha con favoritos, cotizaciones y saldo por cobrar. |
| Avisos y estadísticas | Avisos con insignia y aviso diario; estadísticas de 3, 6 y 12 meses con gráficos y mejores clientes. |
| Respaldo y ajustes | Respaldo y restauración, preferencias (tema claro, oscuro o del sistema, tamaño de letra), ayuda y reclamos. |

## 🏗️ Arquitectura

```mermaid
flowchart LR
    P["Pantallas<br/>app/ (Expo Router)"] --> C["Componentes y reglas<br/>src/components, src/ui y src/lib"]
    C --> D["Consultas<br/>src/db"]
    D --> S[("SQLite local<br/>una base por negocio")]
    C -. "expo-print / expo-sharing" .-> F["PDF y recibos"]
    C -. "enlaces" .-> W["WhatsApp"]
```

| Capa | Tecnología |
|---|---|
| App | React Native 0.88 + Expo 58 (TypeScript 6, React 19) |
| Navegación | Expo Router |
| Estilos | NativeWind (Tailwind 3) |
| Datos | SQLite local (`expo-sqlite`) |
| Documentos | `expo-print`, `expo-sharing` |
| Pruebas | Jest con `jest-expo` |

<details>
<summary>Estructura de carpetas</summary>

```text
CotizaYa/
├── app/        # Pantallas y rutas (cotizaciones, clientes, catálogo, aprobar, estadísticas...)
├── src/
│   ├── components/  # Piezas de pantalla (inicio, detalle, cotización) y UI
│   ├── db/          # Esquema, migraciones, consultas y datos de demostración
│   └── lib/         # Reglas: totales, PDF, enlaces, fechas, avisos, respaldo
├── assets/     # Imágenes e íconos
├── docs/       # Propuesta, planes, estado, auditoría, credenciales de prueba y capturas
├── apk/        # APK de prueba
└── .github/    # CI y plantillas
```

</details>

## 🚀 Inicio rápido

| Requisito | Versión |
|---|---|
| Node.js | 24 (es el que usa la CI; incluye `node:sqlite`) |
| Teléfono o emulador | Expo Go, o un emulador de Android o iOS |

1. Clona el repositorio e instala las dependencias.
   ```bash
   git clone https://github.com/Luiss2080/CotizaYa.git
   cd CotizaYa
   npm install
   ```
2. Levanta la app.
   ```bash
   npx expo start     # Expo Go en Android o iOS
   npm run web        # versión web en http://localhost:8093
   ```
3. En desarrollo, el login muestra una fila de **acceso rápido de prueba** (dueño, ayudante y negocio vacío) que rellena el usuario; las cuentas están en [docs/CREDENCIALES.md](docs/CREDENCIALES.md). Esa fila no aparece en la app publicada, salvo que la exportación web se haga con `EXPO_PUBLIC_DEMO=1`.

### 🔧 Variables de entorno

| Variable | Uso |
|---|---|
| `EXPO_PUBLIC_DEMO` | Con valor `1` activa los datos y cuentas de demostración fuera de desarrollo (por ejemplo, en una exportación web o en el APK de prueba). |

No hay claves ni servidores: no se necesita ningún `.env` para ejecutar la app.

## 🧪 Pruebas

```bash
npm test            # Jest: 18 suites, 78 pruebas (pasan)
npm run typecheck   # tsc --noEmit (sin errores)
npm run lint        # expo lint (sin avisos)
```

Cubren totales y descuentos, formatos de Bs y fechas, validaciones, firma, hash de contraseñas, límite de intentos, mensajes de WhatsApp, PDF, calendario, avisos, ayuda, migraciones de la base, respaldo y listados. Las pantallas se comprobaron a mano en la versión web; no hay pruebas automáticas de interfaz.

## 🔒 Seguridad

- Los datos se guardan solo en el dispositivo, en una base SQLite local. No hay servidor, cuentas ni sincronización.
- Las contraseñas de las cuentas locales se guardan cifradas (hash) y el login limita los intentos fallidos. Quien tenga el teléfono desbloqueado y la sesión abierta puede ver los registros.
- El respaldo es manual (pantalla «Respaldo»): si se borra la app o se pierde el teléfono sin respaldo, se pierden los datos.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).

## 🚧 Lo que todavía no existe

- Prueba en un teléfono Android real (Expo Go, modo avión, permisos, compartir y WhatsApp): hasta ahora se ejecutó en la versión web.
- Aprobación desde el teléfono del cliente: el enlace funciona en el dispositivo del negocio; desde otro teléfono necesita un servidor.
- Servidor, sincronización entre dispositivos y copia de seguridad en la nube.
- Pruebas automáticas de la interfaz.
- Publicación en tiendas y versión 1.0.0 (piloto, por hacer).

### 🗺️ Roadmap

1. ✅ Base y núcleo de la propuesta (cotizar, PDF, aprobación, seguimiento y pagos)
2. ✅ Diferenciador: aviso de cotización abierta y seguimiento con WhatsApp
3. ⏳ Prueba en teléfono real, APK y piloto
4. ⏳ Lanzamiento v1.0.0

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md)

## 🤝 Contribuir

Leé la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## 📄 Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · Cotizaciones que el cliente aprueba desde un enlace, con seguimiento hasta el cobro</sub>
</div>
