# Imágenes para generar con Codex — CotizaYa

> Objetivo: que CotizaYa tenga el mismo acabado visual que **CrucePass**: logo 3D con escena, cabecera de login con
> escena a la derecha y zona libre a la izquierda, pie de login con ola oscura, cabecera de inicio con curva, curva
> decorativa de las hojas, ilustraciones de bienvenida y de estados vacíos y un catálogo propio (rubros de oficios).

## Cómo usar este archivo

1. Cada prompt (bloque de código) se pega tal cual en Codex, seguido de las **restricciones comunes** (sección 1).
2. Se genera con el **tamaño de generación** indicado y se recorta o redimensiona al **tamaño final**.
3. Se guarda con el nombre exacto en `assets/images/<tipo>/` (una subcarpeta por tipo). Cada PNG pesa menos de 500 KB.
4. Se revisa la lista de control del final antes de hacer commit (un commit por imagen: «Imagen: <nombre>»).

## 1. Restricciones comunes (van al final de cada prompt)

```
Restricciones: sin texto, sin letras, sin números, sin logos ni marcas reales (tampoco en herramientas, cajas, latas
de pintura, cascos, camionetas ni carteles: todo es genérico con etiquetas lisas de color), sin rostros realistas
identificables, sin marcas de agua, sin el logotipo de ninguna aplicación de mensajería. El verde no debe ser el color
dominante (es el de CrucePass y el de «cobrado»). Alta definición, bordes limpios.
```

## 2. Concepto visual

El **taller y la obra de un trabajador de oficio** en Bolivia (plomero, electricista, carpintero, instalador): una mesa
de trabajo de madera con herramientas genéricas (llave inglesa, metro amarillo, destornillador, lápiz de carpintero),
tubos, cables y tablas, y en el centro una **hoja de cotización índigo con un check** sobre una tablilla con clip,
que representa la cotización clara y aceptada. Luz de mañana limpia. Las personas, si aparecen, son pequeñas, de
espaldas o de perfil, con casco o gorra, sin rostros.

## 3. Paleta (de `src/theme.ts`)

| Token | Hex | Uso en las imágenes |
|---|---|---|
| `primario` | `#6366F1` | Índigo principal: hoja de cotización, tablilla, brillos |
| `secundario` | `#4338CA` | Índigo profundo: sombras, inicio del degradado |
| `claro` | `#A5B4FC` | Brillos y reflejos |
| `hielo` | `#E0E7FF` | Cielo claro, fondos suaves |
| `oscuro` | `#1E1B4B` | Índigo noche: olas oscuras y siluetas (equivale al petróleo de CrucePass) |
| `fondo` | `#F1F5F9` | Color al que se funden las curvas inferiores |
| acento cálido | `#F59E0B` | Metro, casco, monedas y pequeños destellos |

## 4. La fórmula CrucePass, adaptada

| Pieza en CrucePass | Medida | Equivalente en CotizaYa |
|---|---|---|
| `logo.png` (bus 3D en cuadrado redondeado, arco verde) | 512×512 | `marca/icon.png`: tablilla índigo con hoja de cotización y check, metro amarillo y llave, arco índigo noche |
| `cabecera_login.png` | 841×535 | `cabeceras/cabecera-login.png` (taller con mesa de trabajo a la derecha) |
| `pie_login.png` | 841×255 | `cabeceras/pie-login.png` (ola índigo noche con siluetas de herramientas) |
| `cabecera_estudiante.png` | 841×375 | `cabeceras/cabecera-inicio.png` |
| Ola verde en la esquina de las tarjetas | — | `decor/card-curve.png` (ola índigo) |
| Ilustraciones de bienvenida y vacíos | — | `bienvenida/*`, `ilustraciones/*` y `vacios/*` |
| Catálogo propio | — | `categorias/*` (9 rubros de oficios) |

**Diferencia con CrucePass:** las imágenes no llevan texto: `NOMBRE` y `ESLOGAN` de `src/theme.ts` los pone el
código, así no hay faltas de ortografía generadas por la IA.

---

## 5. Marca

### 5.1 Ícono de la app — `marca/icon.png`

- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** opaco
- **Uso:** `app.json` (`icon`), logo del login, del Inicio y del PDF.

```
Ícono de aplicación móvil para "CotizaYa", una app de cotizaciones y recibos para trabajadores de oficio. Estilo
ilustración 3D semirrealista, brillante y limpio, como un ícono premium de iOS/Android.

Composición: cuadrado con esquinas muy redondeadas (radio ~22%) que ocupa todo el lienzo. En primer plano y centrada,
una tablilla con clip índigo #6366F1 que sostiene una hoja blanca con renglones lisos (sin texto) y una marca de
verificación (check) gruesa índigo; delante y cruzados en diagonal, un metro de cinta amarillo #F59E0B y una llave
inglesa plateada genérica. Reflejos #A5B4FC.

Fondo del cuadrado: degradado diagonal de índigo profundo #4338CA (abajo a la izquierda) a índigo #6366F1 (arriba a la
derecha), con un brillo suave arriba. Un arco grueso índigo noche #1E1B4B con un filo brillante índigo claro recorre
el borde inferior izquierdo y sube por la derecha, como el arco del logo de CrucePass.

Iluminación de estudio suave desde arriba a la izquierda. Se tiene que entender a 48 px: la tablilla con el check es lo
principal; las herramientas son acompañamiento.
```

### 5.2 Primer plano del ícono adaptable (Android) — `marca/adaptive-icon.png`

- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** transparente
- **Uso:** `app.json` → `android.adaptiveIcon.foregroundImage` con `backgroundColor: "#4338CA"`.

```
El mismo símbolo del ícono de CotizaYa: una tablilla con clip índigo #6366F1 con una hoja blanca de renglones lisos y
un check índigo grueso, con un metro de cinta amarillo #F59E0B y una llave inglesa plateada cruzados delante, estilo 3D
semirrealista brillante.

Fondo completamente transparente (PNG con canal alfa): sin cuadrado ni degradado. El símbolo centrado ocupa como máximo
el 60% central del lienzo (zona segura de Android), con margen parejo alrededor.
```

### 5.3 Pantalla de carga — `marca/splash.png`

- **Generación:** 1024×1536 · **Final:** 1284×2778 (se agranda el fondo; el logo queda centrado) · **Fondo:** opaco
- **Uso:** `app.json` → plugin `expo-splash-screen` (fondo `#4F46E5`).

```
Pantalla de carga vertical para la app móvil "CotizaYa". Fondo en degradado vertical de índigo profundo #4338CA
(abajo) a índigo #6366F1 (arriba), con ondas curvas muy sutiles y un brillo claro en el centro.

En el centro exacto, el ícono de la app: un cuadrado redondeado con una tablilla índigo con hoja y check, un metro
amarillo y una llave cruzados, estilo 3D brillante, con un halo de luz #E0E7FF detrás. Debajo del ícono, espacio libre.

En el tercio inferior, la silueta muy tenue de herramientas de oficio alineadas (serrucho, taladro, nivel, llave) en
un índigo más oscuro que el fondo, y una línea curva fina índigo noche #1E1B4B que cruza de lado a lado.
```

### 5.4 Favicon (web) — `marca/favicon.png`

No se genera: se deriva del ícono (48×48) con Pillow.

### 5.5 Marca del PDF de cotización y recibo — `marca/pdf-marca.png`

- **Generación:** 1536×1024 · **Final:** 1200×300 · **Fondo:** transparente
- **Uso:** encabezado de la cotización y del recibo en PDF cuando el negocio no cargó su logo (RP-02).

```
Franja decorativa horizontal muy ancha para el encabezado de una cotización impresa o en PDF. Estilo vectorial limpio
y sobrio. A la izquierda, espacio libre para el logo y el nombre del negocio. En la mitad derecha, ondas curvas suaves
que entran desde el borde derecho: una índigo #6366F1, una índigo profundo #4338CA con transparencia y una línea fina
índigo noche #1E1B4B. Detrás de las ondas, el contorno lineal muy tenue de una tablilla, una regla y una llave en
#E0E7FF. Fondo completamente transparente. Debe verse bien impreso en blanco y negro.
```

---

## 6. Cabeceras

### 6.1 Cabecera del login — `cabeceras/cabecera-login.png`

- **Generación:** 1536×1024 · **Final:** 1536×977 (proporción 841:535) · **Fondo:** opaco

```
Ilustración de cabecera horizontal para la pantalla de inicio de sesión de una app de cotizaciones para trabajadores de
oficio, estilo fotografía semirrealista muy pulida, como un render publicitario.

Mitad derecha: un taller luminoso con una mesa de trabajo de madera: herramientas genéricas ordenadas en un tablero de
pared (llaves, martillo, serrucho, nivel), tubos de cobre y PVC, un rollo de cable, tablas de madera y una caja de
herramientas índigo. Sobre la mesa, una tablilla índigo con una hoja de cotización (renglones lisos, sin texto) y un
metro amarillo #F59E0B. Luz de mañana entrando por una ventana.

Mitad izquierda: casi vacía. Pared clara en degradado de #E0E7FF a blanco, con la silueta muy tenue de estanterías al
fondo. Esta zona queda reservada para el logo, el nombre y el eslogan: no debe haber objetos ahí.

Parte inferior (25% de la altura): una curva diagonal amplia blanca #FFFFFF que sube de izquierda a derecha y tapa la
base de la escena. Sobre el borde de la curva, una franja fina índigo #6366F1 y otra índigo profundo #4338CA, con
brillo, como la cinta de color de CrucePass.
```

### 6.2 Pie del login — `cabeceras/pie-login.png`

- **Generación:** 1536×1024 · **Final:** 1536×466 (proporción 841:255) · **Fondo:** opaco

```
Banda decorativa horizontal para el pie de una pantalla móvil, estilo gráfico vectorial pulido con volumen suave.
Arriba de la banda: color #F1F5F9 liso. Desde la izquierda nace una ola amplia que baja y llena la parte inferior con
un degradado de índigo noche #1E1B4B (abajo a la izquierda) a índigo profundo #4338CA (derecha). Sobre el borde
superior de la ola corren dos líneas curvas finas y brillantes: una índigo #6366F1 y otra índigo claro #A5B4FC.
Dentro de la ola, a la derecha, la silueta muy tenue y semitransparente de herramientas de oficio (llave, serrucho,
taladro, nivel) en índigo claro al 20% de opacidad. En el centro de la zona oscura, un espacio liso y despejado.
Proporción final muy panorámica (aprox. 3,3:1): lo importante va en la franja central horizontal.
```

### 6.3 Cabecera de Inicio y de las secciones — `cabeceras/cabecera-inicio.png`

- **Generación:** 1536×1024 · **Final:** 1536×685 (proporción 841:375) · **Fondo:** opaco
- **Uso:** `EncabezadoApp` (todas las pantallas), detrás del saludo, el avatar y los botones redondos oscuros.

```
Banner horizontal para la cabecera de la pantalla principal de una app de cotizaciones para trabajadores de oficio,
estilo fotografía semirrealista muy pulida.

Lado derecho (40% del ancho): vista lateral de una mesa de trabajo de madera con una caja de herramientas índigo
abierta, una llave inglesa, un metro amarillo, tubos y un rollo de cable genéricos; encima, una tablilla índigo con una
hoja de cotización y un lápiz. Luz cálida suave de mañana.

Lado izquierdo y centro (60%): fondo amplio y limpio en degradado de índigo profundo #4338CA (arriba a la izquierda) a
índigo #6366F1 hacia la derecha, sin objetos, para que quepan el saludo en blanco, el nombre y dos botones redondos
oscuros. Debe tener contraste suficiente con texto blanco.

Borde inferior: una curva suave y amplia en #F1F5F9 que sube levemente hacia la derecha, con una línea fina índigo
claro #A5B4FC encima.
```

### 6.4 Curva decorativa de las hojas — `decor/card-curve.png`

- **Generación:** 1536×1024 · **Final:** 1000×400 · **Fondo:** transparente

```
Elemento decorativo vectorial: una ola suave que entra desde la esquina inferior derecha y sube en curva hacia la
izquierda, ocupando el cuarto inferior derecho del lienzo. Degradado de índigo #6366F1 (abajo a la derecha) a índigo
claro #A5B4FC, con un borde superior brillante y una segunda ola más fina y transparente detrás. El resto del lienzo
completamente transparente (PNG con alfa). Estilo plano con volumen sutil, bordes nítidos.
```

---

## 7. Ilustraciones (800×500, fondo transparente)

```
Ilustración horizontal para una app de cotizaciones para trabajadores de oficio, estilo 3D suave de ícono, fondo
completamente transparente (PNG con alfa). Paleta estricta: índigo #6366F1, índigo profundo #4338CA, índigo claro
#A5B4FC, hielo #E0E7FF, índigo noche #1E1B4B para detalles y ámbar #F59E0B solo en metro, casco y monedas. Composición
centrada con margen del 10%.

Escena: {ESCENA}
```

| Archivo | Escena |
|---|---|
| `ilustraciones/bienvenida-negocio.png` | Una caja de herramientas índigo abierta con una tablilla de cotización con check apoyada al lado y un casco ámbar. Uso: registro de un negocio nuevo. |
| `ilustraciones/aprobacion-firma.png` | Un teléfono con una firma a mano en la pantalla y un sello circular con check índigo al lado. Uso: el cliente acepta la cotización. |
| `ilustraciones/seguimiento-mensaje.png` | Un teléfono con dos globos de chat genéricos (sin logos), un reloj pequeño y una hoja de cotización. Uso: seguimiento de pendientes. |
| `ilustraciones/respaldo.png` | Una carpeta índigo con hojas de cotización entrando en una nube con una flecha y un escudo con check. Uso: respaldo. |
| `ilustraciones/pdf-cotizacion.png` | Una hoja de documento con esquina doblada, una franja índigo arriba, renglones lisos y un sello con check, saliendo de una bandeja con una flecha de compartir. Uso: ajustes del negocio y PDF. |

## 8. Estados vacíos (600×600, fondo transparente)

```
Ilustración de estado vacío para una app móvil de cotizaciones para oficios, estilo 3D suave de ícono, amigable y
simple, que se lea a 140 px. Fondo completamente transparente (PNG con alfa). Paleta estricta: índigo #6366F1, índigo
profundo #4338CA, índigo claro #A5B4FC, hielo #E0E7FF, índigo noche #1E1B4B y ámbar #F59E0B solo en detalles.
Composición centrada con 12% de margen.

Escena: {ESCENA}
```

| Archivo | Escena |
|---|---|
| `vacios/vacio-cotizaciones.png` | Una tablilla índigo con una hoja en blanco, un lápiz de carpintero ámbar y un signo «+» suave. |
| `vacios/vacio-clientes.png` | Una agenda abierta con páginas en blanco y siluetas redondeadas de dos personas (sin rostros) con un signo «+». |
| `vacios/vacio-catalogo.png` | Un tablero de pared vacío con ganchos y una etiqueta de precio en blanco colgando. |
| `vacios/vacio-busqueda.png` | Una lupa índigo sobre una hoja de cotización con un signo de pregunta suave. |
| `vacios/vacio-pagos.png` | Una alcancía índigo con una moneda ámbar entrando y un recibo pequeño enrollado. |
| `vacios/vacio-seguimiento.png` | Una tablilla con check grande y confeti índigo suave: no hay cotizaciones esperando respuesta. |
| `vacios/vacio-usuarios.png` | Un gafete de trabajo índigo con la silueta de una persona con casco y un signo «+». |
| `vacios/vacio-reporte.png` | Un gráfico de barras vacío con una tablilla cerrada y una hoja de calendario. |
| `vacios/vacio-avisos.png` | Una campanita índigo tranquila con un check pequeño y estrellitas suaves: no hay avisos. |
| `vacios/vacio-favoritos.png` | Una estrella índigo grande sobre una caja de herramientas cerrada, con un signo «+» suave. |
| `vacios/vacio-ayuda.png` | Un globo de chat índigo con un signo de pregunta suave y una llave inglesa pequeña al lado. |

## 9. Catálogo: rubros (400×400, fondo transparente)

```
Ícono de rubro para el catálogo de precios de un trabajador de oficio, estilo 3D suave brillante, como una familia de
íconos coherente: objetos agrupados sobre un disco índigo muy claro #E0E7FF con sombra suave. Todo es genérico, sin
texto ni marcas. Fondo completamente transparente (PNG con alfa) fuera del disco. Composición centrada con 10% de
margen.

Rubro: {RUBRO}
```

| Archivo | Rubro |
|---|---|
| `categorias/plomeria.png` | Plomería: un codo y un tubo de cobre, una llave de paso y una llave inglesa. |
| `categorias/electricidad.png` | Electricidad: un rollo de cable, un tomacorriente, un foco y un destornillador. |
| `categorias/carpinteria.png` | Carpintería: tablas de madera, un serrucho y un lápiz de carpintero. |
| `categorias/pintura.png` | Pintura: una lata de pintura índigo sin etiqueta, un rodillo y una brocha. |
| `categorias/albanileria.png` | Albañilería: ladrillos, una bolsa de cemento lisa y una plancha de albañil. |
| `categorias/instalacion.png` | Instalación: un taladro, tarugos y un soporte metálico de pared. |
| `categorias/imprenta.png` | Imprenta: una pila de papel, un rollo de lona y cartuchos de tinta de colores lisos. |
| `categorias/transporte.png` | Transporte y visita: una camioneta pequeña genérica índigo con una escalera en el techo. |
| `categorias/otros.png` | Otros: una caja de herramientas índigo cerrada con una etiqueta en blanco. |

## 10. Bienvenida de 3 pasos (800×800, fondo transparente, plantilla de la sección 7)

| Archivo | Escena |
|---|---|
| `bienvenida/bienvenida-cotiza.png` | Una tablilla índigo con una hoja de cotización con renglones, un metro ámbar y una calculadora genérica sin números. Uso: paso 1, arma la cotización con partidas. |
| `bienvenida/bienvenida-aprueba.png` | Un teléfono índigo con una hoja de documento en pantalla, un sello circular con check y un globo de chat genérico sin logos. Uso: paso 2, el cliente la acepta. |
| `bienvenida/bienvenida-cobra.png` | Una alcancía índigo con monedas ámbar entrando, un recibo enrollado y una llave inglesa. Uso: paso 3, cobra anticipo y saldo. |

---

## Lista de control al recibir las imágenes

- [x] Colores de la paleta (índigo, índigo profundo, hielo e índigo noche), sin verde dominante.
- [x] Sin texto, logos reales ni marcas de agua (revisar herramientas, latas, cajas y camionetas).
- [x] Zonas libres despejadas (izquierda de las cabeceras, centro del pie).
- [x] Las curvas inferiores terminan en `#F1F5F9` o en blanco, según la imagen.
- [x] Los PNG transparentes tienen alfa real (sin cuadriculado ni fondo blanco); esquinas negras redondeadas → se rellenan.
- [x] La tablilla del splash es igual a la del ícono.
- [x] Cada archivo pesa menos de 500 KB.
- [x] Un commit por imagen («Imagen: <nombre>») y otro por cada cambio de código que la use.

## Inventario

Se completa al recibir cada imagen (ver la sección del final de `docs/AUDITORIA.md`).
