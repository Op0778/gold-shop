import ProductCard from './ProductCard';

export default function ProductGrid({
  products = [],
  emptyMessage = 'No products available in this collection yet.',
}) {
  if (!Array.isArray(products) || products.length === 0) {
    return (
      <div className="plp-empty" role="status">
        <span className="plp-empty__diamond" aria-hidden="true" />
        <p className="plp-empty__text">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="plp-grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
