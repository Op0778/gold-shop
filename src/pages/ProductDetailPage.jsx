import { Link, useParams } from 'react-router-dom';
import { getProductById } from '../data/categories';
import Breadcrumb from '../components/Breadcrumb';
import ProductGallery from '../components/ProductGallery';
import ProductInformation, { ProductHeaderInfo } from '../components/ProductInformation';
import ProductActions from '../components/ProductActions';
import '../styles/collection.css';

export default function ProductDetailPage() {
  const { productId } = useParams();
  const product = getProductById(productId);

  if (!product) {
    return (
      <main className="plp-page">
        <div className="plp-container">
          <div className="plp-empty pdp-not-found" role="status">
            <span className="plp-empty__diamond" aria-hidden="true" />
            <h1 className="pdp-not-found__title">Product Not Found</h1>
            <p className="plp-empty__text">
              The jewellery piece you are looking for could not be found.
            </p>
            <div className="pdp-not-found__actions">
              <Link to="/collection/all" className="pdp-btn pdp-btn--primary">
                Browse All Products
              </Link>
              <Link
                to="/"
                state={{ scrollTo: 'collection' }}
                className="pdp-btn pdp-btn--secondary"
              >
                Back to Collections
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const breadcrumbItems = [
    { label: 'Home', to: '/' },
    { label: 'Collection', to: '/', state: { scrollTo: 'collection' } },
    ...(product.categoryName && product.categorySlug
      ? [{ label: product.categoryName, to: `/collection/${product.categorySlug}` }]
      : []),
    { label: product.name },
  ];

  return (
    <main className="plp-page pdp-page">
      <div className="plp-container">
        <header className="pdp-top">
          <Breadcrumb items={breadcrumbItems} />
        </header>

        <section className="pdp-layout" aria-label={product.name}>
          <div className="pdp-layout__media">
            <ProductGallery product={product} />
          </div>

          <div className="pdp-layout__details">
            <ProductHeaderInfo product={product} showInlineFavorite />
            <ProductInformation product={product} />
            <ProductActions product={product} />
          </div>
        </section>

        <footer className="plp-footer">
          {product.categorySlug && product.categoryName ? (
            <Link to={`/collection/${product.categorySlug}`} className="plp-back-link">
              <span aria-hidden="true">&larr;</span>
              <span>Back to {product.categoryName}</span>
            </Link>
          ) : (
            <Link to="/collection/all" className="plp-back-link">
              <span aria-hidden="true">&larr;</span>
              <span>Back to All Products</span>
            </Link>
          )}
          <Link to="/collection/all" className="plp-all-link">
            View All Products
          </Link>
        </footer>
      </div>
    </main>
  );
}
