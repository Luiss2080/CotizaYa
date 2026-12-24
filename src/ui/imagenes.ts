/**
 * Catálogo central de imágenes. Las pantallas piden las imágenes por nombre desde aquí,
 * así un cambio de archivo se hace en un solo lugar. Organización en assets/images/:
 * marca/ (ícono, splash, PDF), cabeceras/, decor/, ilustraciones/, bienvenida/, vacios/ y categorias/ (rubros).
 */
import type { ImageSourcePropType } from 'react-native';

import type { Categoria } from './categorias';

export const imagenes = {
  logo: require('../../assets/images/marca/icon.png'),
  marcaPdf: require('../../assets/images/marca/pdf-marca.png'),
  cabeceraLogin: require('../../assets/images/cabeceras/cabecera-login.png'),
  pieLogin: require('../../assets/images/cabeceras/pie-login.png'),
  cabeceraInicio: require('../../assets/images/cabeceras/cabecera-inicio.png'),
  curva: require('../../assets/images/decor/card-curve.png'),
  vacios: {
    cotizaciones: require('../../assets/images/vacios/vacio-cotizaciones.png'),
    clientes: require('../../assets/images/vacios/vacio-clientes.png'),
    catalogo: require('../../assets/images/vacios/vacio-catalogo.png'),
    busqueda: require('../../assets/images/vacios/vacio-busqueda.png'),
    pagos: require('../../assets/images/vacios/vacio-pagos.png'),
    seguimiento: require('../../assets/images/vacios/vacio-seguimiento.png'),
    usuarios: require('../../assets/images/vacios/vacio-usuarios.png'),
    reporte: require('../../assets/images/vacios/vacio-reporte.png'),
    avisos: require('../../assets/images/vacios/vacio-avisos.png'),
    favoritos: require('../../assets/images/vacios/vacio-favoritos.png'),
    ayuda: require('../../assets/images/vacios/vacio-ayuda.png'),
  },
  bienvenida: {
    cotiza: require('../../assets/images/bienvenida/bienvenida-cotiza.png'),
    aprueba: require('../../assets/images/bienvenida/bienvenida-aprueba.png'),
    cobra: require('../../assets/images/bienvenida/bienvenida-cobra.png'),
  },
  ilustraciones: {
    bienvenida: require('../../assets/images/ilustraciones/bienvenida-negocio.png'),
    firma: require('../../assets/images/ilustraciones/aprobacion-firma.png'),
    seguimiento: require('../../assets/images/ilustraciones/seguimiento-mensaje.png'),
    respaldo: require('../../assets/images/ilustraciones/respaldo.png'),
    pdf: require('../../assets/images/ilustraciones/pdf-cotizacion.png'),
  },
} as const;

/** Catálogo de rubros: una ilustración por rubro. */
const CATEGORIAS: Record<Categoria, ImageSourcePropType> = {
  plomeria: require('../../assets/images/categorias/plomeria.png'),
  electricidad: require('../../assets/images/categorias/electricidad.png'),
  carpinteria: require('../../assets/images/categorias/carpinteria.png'),
  pintura: require('../../assets/images/categorias/pintura.png'),
  albanileria: require('../../assets/images/categorias/albanileria.png'),
  instalacion: require('../../assets/images/categorias/instalacion.png'),
  imprenta: require('../../assets/images/categorias/imprenta.png'),
  transporte: require('../../assets/images/categorias/transporte.png'),
  otros: require('../../assets/images/categorias/otros.png'),
};

export const imagenCategoria = (categoria: string): ImageSourcePropType => CATEGORIAS[categoria as Categoria] ?? CATEGORIAS.otros;

/** Proporciones (ancho ÷ alto) de las cabeceras. */
export const proporciones = { cabeceraLogin: 1536 / 977, cabeceraInicio: 1536 / 685, pieLogin: 1536 / 466 } as const;
