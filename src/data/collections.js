import {
  necklaceProducts,
  bangleProducts,
  earringProducts,
  giftProducts,
  pendantProducts,
  ringProducts,
  chainProducts,
} from './collectionData.js';

/**
 * Normalizes a category entry into a backend-ready collection object.
 * Uses only original data from collectionData.js without inventing
 * missing product descriptions or modifying image paths.
 */
function createCollection({ id, name, slug, products }) {
  const safeProducts = Array.isArray(products) ? products : [];
  const leadItem = safeProducts[0] || null;

  return {
    id,
    name,
    slug,
    image: leadItem?.image || '',
    fallbackImages: Array.isArray(leadItem?.images) ? leadItem.images : [],
    description: leadItem?.description || '',
    itemCount: safeProducts.length,
  };
}

/**
 * Dynamic data source for the vertical Collections showcase.
 * Replace this array with an API response of the same shape in the future;
 * CollectionSection adapts automatically to any collection count.
 */
export const HOME_COLLECTIONS = [
  createCollection({
    id: 'collection-necklaces',
    name: 'Necklaces',
    slug: 'necklaces',
    products: necklaceProducts,
  }),
  createCollection({
    id: 'collection-bangles',
    name: 'Bangles',
    slug: 'bangles',
    products: bangleProducts,
  }),
  createCollection({
    id: 'collection-earrings',
    name: 'Earrings',
    slug: 'earrings',
    products: earringProducts,
  }),
  createCollection({
    id: 'collection-gifts',
    name: 'Gifts',
    slug: 'gifts',
    products: giftProducts,
  }),
  createCollection({
    id: 'collection-pendants',
    name: 'Pendants',
    slug: 'pendants',
    products: pendantProducts,
  }),
  createCollection({
    id: 'collection-rings',
    name: 'Rings',
    slug: 'rings',
    products: ringProducts,
  }),
  createCollection({
    id: 'collection-chains',
    name: 'Chains',
    slug: 'chains',
    products: chainProducts,
  }),

];
