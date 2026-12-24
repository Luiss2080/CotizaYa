/** Cuentas y datos de demostración (ficticios, sin marcas reales). */
import type { Ionicons } from '@expo/vector-icons';

import { trazosATexto, type Trazo } from './firma';
import type { Rol } from './roles';

export type CuentaDemoDatos = {
  usuario: string;
  clave: string;
  nombre: string;
  rol: Rol;
  tienda: string;
  /** Texto corto del chip de acceso rápido. */
  etiqueta: string;
  detalle: string;
  icono: keyof typeof Ionicons.glyphMap;
};

export const CLAVE_DEMO = 'cotiza123';

export const CUENTAS_DEMO: CuentaDemoDatos[] = [
  { usuario: 'ramiro', clave: CLAVE_DEMO, nombre: 'Ramiro Choque', rol: 'dueno', tienda: 'demo', etiqueta: 'Ramiro', detalle: 'Dueño', icono: 'construct' },
  { usuario: 'lucia', clave: CLAVE_DEMO, nombre: 'Lucía Paz', rol: 'ayudante', tienda: 'demo', etiqueta: 'Lucía', detalle: 'Ayudante', icono: 'person' },
  { usuario: 'diego', clave: CLAVE_DEMO, nombre: 'Diego Salvatierra', rol: 'dueno', tienda: 'vacia', etiqueta: 'Diego', detalle: 'Negocio vacío', icono: 'sparkles' },
];

/** Nombre de cada negocio de demostración. */
export const TIENDAS_DEMO: Record<string, string> = { demo: 'Instalaciones Choque', vacia: 'Carpintería El Roble' };

export type ItemDemo = { nombre: string; categoria: string; tipo: 'material' | 'mano_obra'; unidad: string; precio: number };

/** Catálogo sugerido: también se ofrece a un negocio nuevo para empezar rápido. */
export const CATALOGO_SUGERIDO: ItemDemo[] = [
  { nombre: 'Tubo PVC 1/2" (6 m)', categoria: 'plomeria', tipo: 'material', unidad: 'unidad', precio: 32 },
  { nombre: 'Codo PVC 1/2"', categoria: 'plomeria', tipo: 'material', unidad: 'unidad', precio: 3.5 },
  { nombre: 'Llave de paso 1/2"', categoria: 'plomeria', tipo: 'material', unidad: 'unidad', precio: 45 },
  { nombre: 'Grifería de lavamanos', categoria: 'plomeria', tipo: 'material', unidad: 'unidad', precio: 180 },
  { nombre: 'Instalación de punto de agua', categoria: 'plomeria', tipo: 'mano_obra', unidad: 'punto', precio: 120 },
  { nombre: 'Destape de cañería', categoria: 'plomeria', tipo: 'mano_obra', unidad: 'global', precio: 150 },
  { nombre: 'Cable 2,5 mm (rollo 100 m)', categoria: 'electricidad', tipo: 'material', unidad: 'rollo', precio: 390 },
  { nombre: 'Tomacorriente doble', categoria: 'electricidad', tipo: 'material', unidad: 'unidad', precio: 28 },
  { nombre: 'Interruptor simple', categoria: 'electricidad', tipo: 'material', unidad: 'unidad', precio: 22 },
  { nombre: 'Foco LED 12 W', categoria: 'electricidad', tipo: 'material', unidad: 'unidad', precio: 18 },
  { nombre: 'Térmico 20 A', categoria: 'electricidad', tipo: 'material', unidad: 'unidad', precio: 75 },
  { nombre: 'Instalación de punto eléctrico', categoria: 'electricidad', tipo: 'mano_obra', unidad: 'punto', precio: 90 },
  { nombre: 'Revisión del tablero', categoria: 'electricidad', tipo: 'mano_obra', unidad: 'global', precio: 200 },
  { nombre: 'Plancha de melamina 18 mm', categoria: 'carpinteria', tipo: 'material', unidad: 'plancha', precio: 420 },
  { nombre: 'Bisagra cierre lento', categoria: 'carpinteria', tipo: 'material', unidad: 'unidad', precio: 25 },
  { nombre: 'Corredera telescópica', categoria: 'carpinteria', tipo: 'material', unidad: 'unidad', precio: 60 },
  { nombre: 'Armado de mueble a medida', categoria: 'carpinteria', tipo: 'mano_obra', unidad: 'm²', precio: 350 },
  { nombre: 'Pintura látex (balde 18 L)', categoria: 'pintura', tipo: 'material', unidad: 'unidad', precio: 520 },
  { nombre: 'Rodillo y bandeja', categoria: 'pintura', tipo: 'material', unidad: 'unidad', precio: 55 },
  { nombre: 'Pintado de pared', categoria: 'pintura', tipo: 'mano_obra', unidad: 'm²', precio: 18 },
  { nombre: 'Cemento (bolsa 50 kg)', categoria: 'albanileria', tipo: 'material', unidad: 'bolsa', precio: 58 },
  { nombre: 'Cerámica de piso', categoria: 'albanileria', tipo: 'material', unidad: 'm²', precio: 85 },
  { nombre: 'Colocado de cerámica', categoria: 'albanileria', tipo: 'mano_obra', unidad: 'm²', precio: 70 },
  { nombre: 'Soporte de TV de pared', categoria: 'instalacion', tipo: 'material', unidad: 'unidad', precio: 140 },
  { nombre: 'Instalación de ducha eléctrica', categoria: 'instalacion', tipo: 'mano_obra', unidad: 'unidad', precio: 160 },
  { nombre: 'Instalación de aire acondicionado', categoria: 'instalacion', tipo: 'mano_obra', unidad: 'unidad', precio: 450 },
  { nombre: 'Lona impresa', categoria: 'imprenta', tipo: 'material', unidad: 'm²', precio: 65 },
  { nombre: 'Diseño de arte', categoria: 'imprenta', tipo: 'mano_obra', unidad: 'global', precio: 150 },
  { nombre: 'Visita técnica', categoria: 'transporte', tipo: 'mano_obra', unidad: 'global', precio: 50 },
  { nombre: 'Traslado de materiales', categoria: 'transporte', tipo: 'mano_obra', unidad: 'global', precio: 80 },
  { nombre: 'Silicona y tarugos', categoria: 'otros', tipo: 'material', unidad: 'global', precio: 35 },
  { nombre: 'Hora de ayudante', categoria: 'otros', tipo: 'mano_obra', unidad: 'hora', precio: 25 },
];

export type ClienteDemo = { nombre: string; telefono: string | null; direccion: string | null; nota?: string; favorito?: boolean };

export const CLIENTES_DEMO: ClienteDemo[] = [
  { nombre: 'María Fernanda Rojas', telefono: '71234501', direccion: 'Calle Los Tajibos 12, casa verde', favorito: true },
  { nombre: 'Juan Carlos Quispe', telefono: '71234502', direccion: 'Av. Principal esquina 4', nota: 'Prefiere que lo llamen en la tarde' },
  { nombre: 'Elena Vargas', telefono: '71234503', direccion: 'Pasaje Las Flores 8', favorito: true },
  { nombre: 'Pedro Gutiérrez', telefono: null, direccion: 'Frente a la cancha', nota: 'Pedirle su celular' },
  { nombre: 'Condominio Los Pinos', telefono: '71234505', direccion: 'Av. Banzer km 7', nota: 'Hablar con la administradora' },
  { nombre: 'Rosa Elena Mendoza', telefono: '71234506', direccion: 'Barrio Equipetrol, calle 9' },
  { nombre: 'Colegio San Andrés', telefono: '71234507', direccion: 'Calle Sucre 230' },
  { nombre: 'Wilfredo Mamani', telefono: '71234508', direccion: null },
  { nombre: 'Patricia Suárez', telefono: '71234509', direccion: 'Condominio El Sol, bloque B' },
  { nombre: 'Restaurante La Brasa', telefono: '71234510', direccion: 'Av. Grigotá 1550', favorito: true },
];

/** Partida de demostración: índice del catálogo y cantidad. */
export type CotizacionDemo = {
  cliente: number;
  concepto: string;
  /** Días atrás de la fecha de la cotización. */
  hace: number;
  vigencia: number;
  estado: 'pendiente' | 'aprobada' | 'en_trabajo' | 'terminada' | 'cobrada' | 'rechazada';
  partidas: [number, number][];
  descuento?: number;
  /** Días atrás de la primera apertura del enlace (y cuántas veces lo abrió). */
  vista?: [number, number];
  contacto?: number;
  /** Pagos: [días atrás, fracción del total, medio]. */
  pagos?: [number, number, string][];
  notas?: string;
};

export const COTIZACIONES_DEMO: CotizacionDemo[] = [
  { cliente: 0, concepto: 'Cambio de grifería del baño', hace: 2, vigencia: 15, estado: 'pendiente', partidas: [[3, 1], [2, 2], [4, 2], [28, 1]], vista: [1, 3] },
  { cliente: 1, concepto: 'Instalación eléctrica de la cocina', hace: 9, vigencia: 15, estado: 'pendiente', partidas: [[6, 1], [7, 4], [8, 2], [10, 1], [11, 6]], contacto: 5 },
  { cliente: 4, concepto: 'Pintado de áreas comunes', hace: 13, vigencia: 15, estado: 'pendiente', partidas: [[17, 6], [18, 3], [19, 320]], descuento: 5, vista: [10, 1] },
  { cliente: 3, concepto: 'Destape y revisión de cañerías', hace: 25, vigencia: 15, estado: 'pendiente', partidas: [[5, 1], [28, 1]] },
  { cliente: 5, concepto: 'Ropero de melamina a medida', hace: 6, vigencia: 20, estado: 'pendiente', partidas: [[13, 4], [14, 8], [15, 4], [16, 3]] },
  { cliente: 2, concepto: 'Ducha eléctrica y punto de agua', hace: 18, vigencia: 15, estado: 'aprobada', partidas: [[24, 1], [4, 1], [10, 1], [30, 1]], vista: [17, 2], pagos: [[15, 0.5, 'qr']] },
  { cliente: 6, concepto: 'Iluminación LED de 4 aulas', hace: 30, vigencia: 30, estado: 'en_trabajo', partidas: [[9, 24], [8, 4], [11, 8], [31, 16]], descuento: 8, pagos: [[26, 0.4, 'transferencia']] },
  { cliente: 9, concepto: 'Cerámica del área de cocina', hace: 40, vigencia: 15, estado: 'terminada', partidas: [[20, 6], [21, 22], [22, 22], [29, 1]], pagos: [[36, 0.5, 'efectivo'], [10, 0.2, 'qr']] },
  { cliente: 0, concepto: 'Revisión del tablero eléctrico', hace: 55, vigencia: 15, estado: 'cobrada', partidas: [[12, 1], [10, 2]], pagos: [[50, 1, 'efectivo']] },
  { cliente: 8, concepto: 'Soporte de TV y punto eléctrico', hace: 33, vigencia: 15, estado: 'cobrada', partidas: [[23, 1], [11, 1], [7, 1]], pagos: [[31, 0.5, 'qr'], [28, 0.5, 'qr']] },
  { cliente: 9, concepto: 'Lona para la fachada', hace: 70, vigencia: 10, estado: 'cobrada', partidas: [[26, 6], [27, 1]], pagos: [[66, 1, 'transferencia']] },
  { cliente: 7, concepto: 'Aire acondicionado del dormitorio', hace: 21, vigencia: 15, estado: 'rechazada', partidas: [[25, 1], [6, 1], [10, 1]], notas: 'Incluye garantía de 6 meses en la instalación' },
  { cliente: 2, concepto: 'Mueble de cocina bajo mesada', hace: 85, vigencia: 15, estado: 'cobrada', partidas: [[13, 3], [14, 6], [16, 2]], pagos: [[80, 0.5, 'efectivo'], [72, 0.5, 'efectivo']] },
  { cliente: 4, concepto: 'Iluminación del parqueo', hace: 48, vigencia: 15, estado: 'rechazada', partidas: [[9, 12], [11, 6]] },
];

/** Generador pseudoaleatorio con semilla: los datos de demostración salen siempre iguales. */
export function aleatorio(semilla: number): () => number {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

/** Firma garabateada distinta para cada semilla (cotizaciones aprobadas en persona). */
export function firmaDemo(semilla: number): string {
  const r = aleatorio(semilla);
  const trazos: Trazo[] = [];
  let x = 30;
  for (let t = 0; t < 2; t++) {
    const trazo: Trazo = [];
    const largo = 18 + Math.floor(r() * 10);
    for (let i = 0; i < largo; i++) {
      x += 4 + r() * 6;
      trazo.push({ x, y: 75 + Math.sin(i * (0.7 + r() * 0.5)) * (18 + r() * 14) });
    }
    trazos.push(trazo);
    x += 10;
  }
  return trazosATexto(trazos, 320, 150);
}
