<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de CotizaYa" />
  <h1>CotizaYa</h1>
  <p><b>Cotizaciones que el cliente aprueba desde un enlace, con seguimiento hasta el cobro.</b></p>
  <img src="https://img.shields.io/badge/estado-en%20desarrollo-orange?style=for-the-badge" alt="Estado: en desarrollo" />
  <img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo" alt="Expo" />
  <img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react" alt="React_Native" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite" />
  <img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia-MIT" />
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

**CotizaYa** es una app móvil para Android e iOS que funciona sin conexión: los datos quedan en el teléfono.

**Para:** Carpinteros, imprentas e instaladores · **Estado:** en desarrollo (base programada y ejecutada en versión web, sin probar en teléfono)

## 🎬 Vista rápida

<table>
  <tr>
    <td align="center" valign="top" width="33%"><a href="docs/screenshots/inicio.png"><img src="docs/screenshots/inicio.png" width="100%" alt="Inicio de CotizaYa con saldo por cobrar y accesos rápidos" /></a><br /><sub>Inicio</sub></td>
    <td align="center" valign="top" width="33%"><a href="docs/screenshots/nuevo.png"><img src="docs/screenshots/nuevo.png" width="100%" alt="Formulario de nueva cotización" /></a><br /><sub>Nueva cotización</sub></td>
    <td align="center" valign="top" width="33%"><a href="docs/screenshots/detalle.png"><img src="docs/screenshots/detalle.png" width="100%" alt="Detalle de una cotización con su estado y partidas" /></a><br /><sub>Detalle</sub></td>
  </tr>
</table>

Capturas de la app ejecutada en su versión web, a tamaño de teléfono y con datos de ejemplo. En Android o iOS puede verse con pequeñas diferencias.

Flujo principal:

```text
Inicio (lista) → Registrar → Detalle → agregar datos y ver el resumen
```

## ✨ Características

| Característica | Detalle |
|---|---|
| Lista y alta, pantalla de detalle y formularios | Cotizaciones con ítems, pagos y saldo por cobrar |
| Anticipos, pagos y saldo por cobrar | Programado |
| Base de datos local SQLite y validaciones con pruebas | Programado |

### 📝 Cómo se usa

1. En **Inicio**, toca **Registrar cotización** y completa el formulario.
2. Toca un registro de la lista para volver a abrirlo; al guardar uno nuevo se abre solo.
3. En el detalle se ve **saldo por cobrar** y se agregan: ítems, anticipos y pagos.

### Datos que registra

**Cotización**

| Campo | Tipo | Obligatorio |
|---|---|---|
| Cliente | Texto | Sí |
| Teléfono | Texto | No |
| Trabajo a cotizar | Texto | Sí |

**Ítems**

| Campo | Tipo | Obligatorio |
|---|---|---|
| Descripción | Texto | Sí |
| Cantidad | Número mayor que cero | Sí |
| Precio unitario (Bs) | Número mayor que cero | Sí |

**Anticipos y pagos**

| Campo | Tipo | Obligatorio |
|---|---|---|
| Monto (Bs) | Número mayor que cero | Sí |

### Reglas que aplica la app

- El saldo es el total de los ítems menos los anticipos y pagos.
- Cada cotización nueva queda como «pendiente»; la app todavía no permite cambiar ese estado.
- Todavía no genera PDF ni enlace de aprobación.
- Los datos se guardan solo en el dispositivo: no hay cuentas, servidor ni copia de seguridad.

## 🏗️ Arquitectura

```mermaid
flowchart LR
    P["Pantallas<br/>app/ (Expo Router)"] --> C["Componentes y reglas<br/>src/components y src/lib"]
    C --> D["Consultas<br/>src/db"]
    D --> S[("SQLite<br/>en el dispositivo")]
```

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Pruebas | Jest |

<details>
<summary>Estructura de carpetas</summary>

```text
CotizaYa/
├── app/        # Pantallas y rutas
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes y estado
└── .github/    # CI y plantillas
```

</details>

## 🚀 Inicio rápido

| Requisito | Versión |
|---|---|
| Node.js | 20 o superior |
| Teléfono o emulador | Expo Go, o un emulador de Android o iOS |

1. Clona el repositorio e instala las dependencias.
   ```bash
   git clone https://github.com/Luiss2080/CotizaYa.git
   cd CotizaYa
   npm install
   ```
2. Levanta la app.
   ```bash
   npx expo start
   ```
3. Escanea el código QR con Expo Go, o abre un emulador desde la misma terminal.

## 🧪 Pruebas

```bash
npm test
npx tsc --noEmit
```

## 🔒 Seguridad

- Los datos se guardan solo en el dispositivo, en una base SQLite local. No hay servidor, cuentas ni sincronización.
- La app no pide contraseña: quien tenga el teléfono desbloqueado puede ver los registros.
- No hay copia de seguridad: si se borra la app o se pierde el teléfono, se pierden los datos.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).

## 🚧 Lo que todavía no existe

- Editar y borrar registros.
- Catálogo y clientes.
- Cotización en PDF con logo.
- Enlace de aprobación para el cliente (requiere servidor).
- Aviso de cotización abierta (requiere servidor).
- Lista de seguimiento de pendientes.
- Prueba en un teléfono real: hasta ahora se ejecutó en la versión web.

### 🗺️ Roadmap

1. Completar la base (4 días)
2. Núcleo de la propuesta (11 días)
3. Diferenciador (6 días)
4. Piloto y lanzamiento (12 días)

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md)

## 🤝 Contribuir

Leé la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## 📄 Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · Cotizaciones que el cliente aprueba desde un enlace, con seguimiento hasta el cobro</sub>
</div>
