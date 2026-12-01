/**
 * Colección de imágenes fotográficas reales y recursos visuales para el catálogo de Lunaria.
 * Se importan desde src/assets/Ramos/ para que Vite gestione el empaquetado y optimización.
 */

import azulImg from '../assets/Ramos/azul.jpg';
import comprasImg from '../assets/Ramos/compras.jpg';
import entregaDomicilioImg from '../assets/Ramos/entrega-domicilio.jpg';
import entregaTiendaImg from '../assets/Ramos/entrega-tienda.jpg';
import girasolesImg from '../assets/Ramos/girasoles.jpg';
import lirioRosaImg from '../assets/Ramos/lirio-rosa.jpg';
import ramo1Img from '../assets/Ramos/ramo-1.jpg';
import variedadBouquetImg from '../assets/Ramos/variedad-bouquet.jpg';
import videoframeImg from '../assets/Ramos/videoframe.png';

// Nuevas fotos integradas
import rosasRojasLazoSatinImg from '../assets/Ramos/24-rosas-rojas-lazo-satin.jpg';
import rosasRojas24Img from '../assets/Ramos/24-rosas-rojas.jpg';
import orquideaImg from '../assets/Ramos/orquidea.jpg';
import ceramicaBugambiliaImg from '../assets/Ramos/ceramica-bugambilia.jpg';
import liriosBlancosBugambiliaImg from '../assets/Ramos/lirios-blancos-bugambilia.jpg';
import liriosNubeImg from '../assets/Ramos/lirios-nube.jpg';

/**
 * Mapa centralizado de fotografías reales de arreglos florales
 */
export const FLOWER_IMAGES = {
  // Nombres directos de los archivos
  azul: azulImg,
  compras: comprasImg,
  entregaDomicilio: entregaDomicilioImg,
  entregaTienda: entregaTiendaImg,
  girasoles: girasolesImg,
  lirioRosa: lirioRosaImg,
  ramo1: ramo1Img,
  variedadBouquet: variedadBouquetImg,
  videoframe: videoframeImg,
  rosasRojasLazoSatin: rosasRojasLazoSatinImg,
  rosasRojas24: rosasRojas24Img,
  orquidea: orquideaImg,
  ceramicaBugambilia: ceramicaBugambiliaImg,
  liriosBlancosBugambilia: liriosBlancosBugambiliaImg,
  liriosNube: liriosNubeImg,

  // Alias semánticos y por florería / catálogo
  roses: rosasRojas24Img,
  rosesBlush: entregaDomicilioImg,
  rosesLazoSatin: rosasRojasLazoSatinImg,
  sunflowers: girasolesImg,
  liliesAndRoses: lirioRosaImg,
  mixedBouquet: variedadBouquetImg,
  wildFlowers: videoframeImg,
  artisanPot: ceramicaBugambiliaImg,
  blueBouquet: azulImg,
  giftBoutique: comprasImg,
  orchidArrangement: orquideaImg,
  sympathyWhiteLilies: liriosBlancosBugambiliaImg,
  sympathyCloudLilies: liriosNubeImg,
} as const;

export type FlowerImageKey = keyof typeof FLOWER_IMAGES;

export interface FlowerImageOption {
  id: string;
  label: string;
  url: string;
  category: string;
}

/**
 * Lista completa de imágenes fotográficas reales disponibles para catálogo y formularios
 */
export const AVAILABLE_FLOWER_IMAGES: FlowerImageOption[] = [
  {
    id: '24-rosas-rojas-lazo-satin',
    label: '24 Rosas Rojas con Lazo Satín (Bugambilia)',
    url: rosasRojasLazoSatinImg,
    category: 'Rosas',
  },
  {
    id: '24-rosas-rojas',
    label: '24 Rosas Rojas de Lujo (Rosas del Valle)',
    url: rosasRojas24Img,
    category: 'Rosas',
  },
  {
    id: 'ramo-1',
    label: 'Ramo Tradicional de Rosas Rojas',
    url: ramo1Img,
    category: 'Rosas',
  },
  {
    id: 'entrega-domicilio',
    label: 'Ramo de Rosas Blush & Eucalipto',
    url: entregaDomicilioImg,
    category: 'Rosas',
  },
  {
    id: 'girasoles',
    label: 'Bouquet de Girasoles del Altiplano',
    url: girasolesImg,
    category: 'Girasoles',
  },
  {
    id: 'orquidea',
    label: 'Arreglo Amor Eterno con Orquídea & Rosas',
    url: orquideaImg,
    category: 'Orquídeas',
  },
  {
    id: 'ceramica-bugambilia',
    label: 'Centro Silvestre en Cerámica Tradicional',
    url: ceramicaBugambiliaImg,
    category: 'Cerámica',
  },
  {
    id: 'lirios-blancos-bugambilia',
    label: 'Corona Solemne de Rosas y Lirios Blancos',
    url: liriosBlancosBugambiliaImg,
    category: 'Condolencias',
  },
  {
    id: 'lirios-nube',
    label: 'Arreglo Imperial Lirios y Nube',
    url: liriosNubeImg,
    category: 'Lirios',
  },
  {
    id: 'lirio-rosa',
    label: 'Lirios y Rosas en Jarrón Cristal',
    url: lirioRosaImg,
    category: 'Lirios',
  },
  {
    id: 'variedad-bouquet',
    label: 'Bouquet Festivo Multicolor de Temporada',
    url: variedadBouquetImg,
    category: 'Variados',
  },
  {
    id: 'videoframe',
    label: 'Sinfonía Floral Silvestre Falda de La Malintzi',
    url: videoframeImg,
    category: 'Silvestres',
  },
  {
    id: 'azul',
    label: 'Ramo Atelier Personalizado Celeste y Follajes',
    url: azulImg,
    category: 'Personalizados',
  },
  {
    id: 'compras',
    label: 'Boutique Regalo en Bolsa & Bombones',
    url: comprasImg,
    category: 'Regalos',
  },
  {
    id: 'entrega-tienda',
    label: 'Jarrón Artesanal con Flores del Campo',
    url: entregaTiendaImg,
    category: 'Arreglos',
  },
];

export function getFlowerImageUrl(keyOrUrl?: string): string {
  if (!keyOrUrl) return FLOWER_IMAGES.roses;
  if (keyOrUrl in FLOWER_IMAGES) {
    return FLOWER_IMAGES[keyOrUrl as FlowerImageKey];
  }
  return keyOrUrl;
}

/* ==========================================================================
   Paletas y generadores SVG decorativos (Mantenidos para compatibilidad)
   ========================================================================== */

export const FLOWER_PALETTES = {
  roseBlush: {
    bg: 'from-[#FDF2F0] to-[#F5DFDC]',
    primary: '#C86D67',
    secondary: '#DE9E99',
    accent: '#8C3D38',
    leaf: '#5D735E',
  },
  sunflowerWarm: {
    bg: 'from-[#FEF9E7] to-[#FCEBB7]',
    primary: '#D9981E',
    secondary: '#F2B93B',
    accent: '#80500B',
    leaf: '#4F6851',
  },
  tulipPastel: {
    bg: 'from-[#F9F0F5] to-[#EBD5E2]',
    primary: '#B6608F',
    secondary: '#D894B9',
    accent: '#732F54',
    leaf: '#526955',
  },
  sympathyPeace: {
    bg: 'from-[#F5F7F8] to-[#E3E8EB]',
    primary: '#60727D',
    secondary: '#9EB0BC',
    accent: '#334047',
    leaf: '#455948',
  },
  anniversaryRomantic: {
    bg: 'from-[#FAEDEE] to-[#EFC7CA]',
    primary: '#A33742',
    secondary: '#C96872',
    accent: '#5E1B23',
    leaf: '#3B523E',
  },
  seasonWild: {
    bg: 'from-[#F3F6ED] to-[#DDE7CF]',
    primary: '#85964B',
    secondary: '#B5C47F',
    accent: '#4C5824',
    leaf: '#3E5035',
  },
};

export function getFloralSvg(type: 'roses' | 'sunflowers' | 'tulips' | 'arrangement' | 'sympathy' | 'birthday' | 'seasonal' | 'custom'): string {
  switch (type) {
    case 'roses':
      return FLOWER_IMAGES.roses;
    case 'sunflowers':
      return FLOWER_IMAGES.sunflowers;
    case 'sympathy':
      return FLOWER_IMAGES.sympathyWhiteLilies;
    case 'tulips':
      return FLOWER_IMAGES.lirioRosa;
    case 'seasonal':
      return FLOWER_IMAGES.wildFlowers;
    case 'birthday':
      return FLOWER_IMAGES.mixedBouquet;
    case 'arrangement':
    case 'custom':
    default:
      return FLOWER_IMAGES.artisanPot;
  }
}
