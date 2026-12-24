import type { Ionicons } from '@expo/vector-icons';

/** Rubros del catálogo de precios (la imagen de cada uno se toma de src/ui/imagenes.ts). */
export const CATEGORIAS = [
  { valor: 'plomeria', texto: 'Plomería', icono: 'water' },
  { valor: 'electricidad', texto: 'Electricidad', icono: 'flash' },
  { valor: 'carpinteria', texto: 'Carpintería', icono: 'hammer' },
  { valor: 'pintura', texto: 'Pintura', icono: 'color-fill' },
  { valor: 'albanileria', texto: 'Albañilería', icono: 'cube' },
  { valor: 'instalacion', texto: 'Instalación', icono: 'construct' },
  { valor: 'imprenta', texto: 'Imprenta', icono: 'print' },
  { valor: 'transporte', texto: 'Transporte y visita', icono: 'car' },
  { valor: 'otros', texto: 'Otros', icono: 'briefcase' },
] as const satisfies readonly { valor: string; texto: string; icono: keyof typeof Ionicons.glyphMap }[];

export type Categoria = (typeof CATEGORIAS)[number]['valor'];

export const nombreCategoria = (valor: string) => CATEGORIAS.find((c) => c.valor === valor)?.texto ?? 'Otros';
export const esCategoria = (valor: string): valor is Categoria => CATEGORIAS.some((c) => c.valor === valor);

/** Tipo de partida: lo que se compra o lo que se cobra por el trabajo. */
export const TIPOS_PARTIDA = [
  { valor: 'material', texto: 'Material', plural: 'Materiales', icono: 'cube-outline' },
  { valor: 'mano_obra', texto: 'Mano de obra', plural: 'Mano de obra', icono: 'construct-outline' },
] as const satisfies readonly { valor: string; texto: string; plural: string; icono: keyof typeof Ionicons.glyphMap }[];

export type TipoPartida = (typeof TIPOS_PARTIDA)[number]['valor'];
export const nombreTipo = (valor: string) => TIPOS_PARTIDA.find((t) => t.valor === valor)?.texto ?? 'Material';

/** Unidades frecuentes para el catálogo y las partidas. */
export const UNIDADES = ['unidad', 'metro', 'm²', 'm³', 'hora', 'día', 'punto', 'global', 'kg', 'litro', 'rollo', 'bolsa', 'plancha'] as const;
