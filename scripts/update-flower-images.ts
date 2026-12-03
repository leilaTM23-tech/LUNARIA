/**
 * Reemplaza en Supabase las ilustraciones SVG genéricas por las fotografías de public/flores/.
 *
 * Solo toca imágenes que sigan siendo una ilustración (data:image/svg...): las fotos que
 * hayan subido las florerías y el resto de los datos se conservan. No borra nada.
 *
 * Uso: npm run images:supabase
 */
import dotenv from 'dotenv';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import { productPhoto } from '../src/data/flowerPhotos';
import { INITIAL_PRODUCT_OFFERS } from '../src/data/seedData';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const url = (process.env.VITE_SUPABASE_URL || '').trim();
const key = (process.env.VITE_SUPABASE_ANON_KEY || '').trim();
if (!url || !key) {
  console.error('❌ Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en .env.local');
  process.exit(1);
}

const supabase = createClient(url, key);
const isIllustration = (src: unknown) => typeof src === 'string' && src.startsWith('data:image/svg');

/** Foto de una oferta: la del dato semilla si existe; si no, la del producto del catálogo. */
const seedOfferPhoto = new Map(INITIAL_PRODUCT_OFFERS.map((o) => [o.id, o.images[0]]));
const offerPhoto = (offerId: string | undefined, catalogProductId: string) =>
  (offerId && seedOfferPhoto.get(offerId)) || productPhoto(catalogProductId);

async function main() {
  // 1. Catálogo maestro
  const { data: products, error: e1 } = await supabase.from('catalog_products').select('id, default_image_url');
  if (e1) throw new Error(`catalog_products: ${e1.message}`);
  let n = 0;
  for (const p of products ?? []) {
    const next = productPhoto(p.id);
    if (!isIllustration(p.default_image_url) || next === p.default_image_url) continue;
    const { error } = await supabase.from('catalog_products').update({ default_image_url: next }).eq('id', p.id);
    if (error) throw new Error(`catalog_products ${p.id}: ${error.message}`);
    n++;
  }
  console.log(`✔ catalog_products: ${n} actualizados`);

  // 2. Ofertas de las florerías
  const { data: offers, error: e2 } = await supabase.from('product_offers').select('id, catalog_product_id, images');
  if (e2) throw new Error(`product_offers: ${e2.message}`);
  n = 0;
  for (const o of offers ?? []) {
    const images: string[] = Array.isArray(o.images) ? o.images : [];
    if (images.length > 0 && !images.some(isIllustration)) continue;
    const photo = offerPhoto(o.id, o.catalog_product_id);
    const next = images.length === 0 ? [photo] : images.map((src) => (isIllustration(src) ? photo : src));
    if (JSON.stringify(next) === JSON.stringify(images)) continue;
    const { error } = await supabase.from('product_offers').update({ images: next }).eq('id', o.id);
    if (error) throw new Error(`product_offers ${o.id}: ${error.message}`);
    n++;
  }
  console.log(`✔ product_offers: ${n} actualizadas`);

  // 3. Renglones de los pedidos (guardan una copia de la imagen)
  const { data: orders, error: e3 } = await supabase.from('orders').select('id, items');
  if (e3) throw new Error(`orders: ${e3.message}`);
  n = 0;
  for (const order of orders ?? []) {
    const items: any[] = Array.isArray(order.items) ? order.items : [];
    if (!items.some((i) => isIllustration(i.productImage))) continue;
    const next = items.map((i) =>
      isIllustration(i.productImage) ? { ...i, productImage: offerPhoto(i.offerId, i.catalogProductId) } : i
    );
    const { error } = await supabase.from('orders').update({ items: next }).eq('id', order.id);
    if (error) throw new Error(`orders ${order.id}: ${error.message}`);
    n++;
  }
  console.log(`✔ orders: ${n} actualizados`);
}

main()
  .then(() => console.log('\n✅ Imágenes actualizadas.'))
  .catch((err) => {
    console.error(`\n❌ ${err.message}`);
    process.exit(1);
  });
