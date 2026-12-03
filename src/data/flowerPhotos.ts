import { getFloralSvg } from './flowerImages';

/**
 * Fotografías reales de los arreglos (servidas desde public/flores/).
 *
 * Cada producto del catálogo maestro tiene una o más fotos: la primera es la imagen
 * por defecto del producto y las demás se reparten entre las ofertas de distintas
 * florerías para que no todas se vean idénticas.
 */
const photo = (file: string) => `/flores/${file}`;

export const FLOWER_PHOTOS = {
  rosasRojasPapelCrema: photo('rosas-rojas-papel-crema.jpeg'),
  rosasRojasListon: photo('rosas-rojas-liston.jpeg'),
  orquideasAzules: photo('orquideas-azules.jpeg'),
  bugambiliaJarronCeramica: photo('bugambilia-jarron-ceramica.jpeg'),
  ramoRosasLirioFlorista: photo('ramo-rosas-lirio-florista.jpeg'),
  gerberasRosasEntrega: photo('gerberas-rosas-entrega.jpeg'),
  ramoSilvestreTaller: photo('ramo-silvestre-taller.jpeg'),
  girasoles: photo('girasoles.jpeg'),
  liriosStargazerRosasRojas: photo('lirios-stargazer-rosas-rojas.jpeg'),
  liriosBlancosFresias: photo('lirios-blancos-fresias.jpeg'),
  rosasLiriosOrquideas: photo('rosas-lirios-orquideas.jpeg'),
  orquideasRosas: photo('orquideas-rosas.jpeg'),
  floreriaExhibidor: photo('floreria-exhibidor.jpeg'),
  liriosRosasRosa: photo('lirios-rosas-rosa.jpeg'),
} as const;

/** Fotos por producto del catálogo maestro (id de catalog_products). */
export const CATALOG_PHOTOS: Record<string, string[]> = {
  'cp-rosas-blush': [FLOWER_PHOTOS.liriosRosasRosa, FLOWER_PHOTOS.ramoRosasLirioFlorista],
  'cp-rosas-rojas-lujo': [FLOWER_PHOTOS.rosasRojasPapelCrema, FLOWER_PHOTOS.rosasRojasListon],
  'cp-girasoles-campo': [FLOWER_PHOTOS.girasoles],
  // Aún no hay fotografía de tulipanes: se conserva la ilustración.
  'cp-tulipanes-holandeses': [getFloralSvg('tulips')],
  'cp-condolencias-paz': [FLOWER_PHOTOS.liriosBlancosFresias],
  'cp-arreglo-ceramica': [FLOWER_PHOTOS.bugambiliaJarronCeramica],
  'cp-cumpleanos-celebracion': [FLOWER_PHOTOS.gerberasRosasEntrega],
  'cp-ramo-personalizado-lux': [FLOWER_PHOTOS.orquideasAzules, FLOWER_PHOTOS.orquideasRosas],
  'cp-temporada-malintzi': [FLOWER_PHOTOS.ramoSilvestreTaller],
  'cp-aniversario-amor-eterno': [FLOWER_PHOTOS.rosasLiriosOrquideas, FLOWER_PHOTOS.liriosStargazerRosasRojas],
};

/**
 * Foto de un producto del catálogo. `variant` elige entre sus fotos alternativas
 * (se recorre de forma circular). Si el producto no tiene foto, usa la ilustración genérica.
 */
export function productPhoto(catalogProductId: string, variant = 0): string {
  const list = CATALOG_PHOTOS[catalogProductId];
  if (!list || list.length === 0) return getFloralSvg('arrangement');
  return list[variant % list.length];
}
