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
 * Backend-ready category configuration mapping each route slug
 * directly to its exact original array in collectionData.js.
 * No product data is duplicated, modified, or invented.
 */
export const COLLECTION_CATEGORIES = [
  {
    id: 'cat-necklaces',
    slug: 'necklaces',
    name: 'Necklaces',
    products: necklaceProducts,
  },
  {
    id: 'cat-bangles',
    slug: 'bangles',
    name: 'Bangles',
    products: bangleProducts,
  },
  {
    id: 'cat-earrings',
    slug: 'earrings',
    name: 'Earrings',
    products: earringProducts,
  },
  {
    id: 'cat-gifts',
    slug: 'gifts',
    name: 'Gifts',
    products: giftProducts,
  },
  {
    id: 'cat-pendants',
    slug: 'pendants',
    name: 'Pendants',
    products: pendantProducts,
  },
  {
    id: 'cat-rings',
    slug: 'rings',
    name: 'Rings',
    products: ringProducts,
  },
  {
    id: 'cat-chains',
    slug: 'chains',
    name: 'Chains',
    products: chainProducts,
  },
];

/**
 * Flat, deduplicated list of all products enriched only with their
 * category relationship (`categoryId`, `categorySlug`, `categoryName`)
 * using shallow copies so original collectionData.js objects stay untouched.
 */
export const ALL_PRODUCTS = (() => {
  const seenIds = new Set();
  const combined = [];

  COLLECTION_CATEGORIES.forEach((category) => {
    const items = Array.isArray(category.products) ? category.products : [];
    items.forEach((product) => {
      if (!product || product.id === undefined || product.id === null) return;
      const key = String(product.id);
      if (seenIds.has(key)) return;
      seenIds.add(key);

      combined.push({
        ...product,
        categoryId: category.id,
        categorySlug: category.slug,
        categoryName: category.name,
      });
    });
  });

  return combined;
})();

export function getCategoryBySlug(slug) {
  if (!slug) return null;
  return COLLECTION_CATEGORIES.find((cat) => cat.slug === slug) || null;
}

export function getProductsByCategorySlug(slug) {
  if (!slug) return [];
  return ALL_PRODUCTS.filter((product) => product.categorySlug === slug);
}

export function getAllProducts() {
  return ALL_PRODUCTS;
}

export function getProductById(productId) {
  if (productId === undefined || productId === null || productId === '') return null;
  const target = String(productId);
  return ALL_PRODUCTS.find((product) => String(product.id) === target) || null;
}

export function formatWeight(weight) {
  if (weight === undefined || weight === null || weight === '') return '';
  return `${weight} g`;
}

/**
 * Returns deduplicated image paths strictly from this product's original
 * `image` and `images` properties in collectionData.js.
 */
export function getProductImages(product) {
  if (!product) return [];
  const list = [];
  if (product.image) list.push(product.image);
  if (Array.isArray(product.images)) {
    product.images.forEach((src) => {
      if (src && !list.includes(src)) list.push(src);
    });
  }
  return list;
}

export function formatInrPrice(price) {
  if (typeof price !== 'number' || Number.isNaN(price)) return '';
  const hasDecimals = !Number.isInteger(price);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(price);
}
