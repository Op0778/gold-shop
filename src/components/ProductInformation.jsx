import { Link } from 'react-router-dom';
import { formatInrPrice, formatWeight } from '../data/categories';
import FavoriteButton from './FavoriteButton';

/**
 * Displays ONLY actual available fields from collectionData.js.
 * Renders header (name/price/category/tag) and specification rows separately
 * so mobile can stack cleanly in the exact required order.
 */
export function ProductHeaderInfo({ product, showInlineFavorite = false }) {
  const formattedPrice = formatInrPrice(product?.price);
  const categoryLabel = product?.category || product?.categoryName || '';

  return (
    <div className="pdp-head">
      {(categoryLabel || product?.tag) && (
        <div className="pdp-head__meta">
          {categoryLabel && product?.categorySlug ? (
            <Link to={`/collection/${product.categorySlug}`} className="pdp-head__category">
              {categoryLabel}
            </Link>
          ) : (
            categoryLabel && <span className="pdp-head__category">{categoryLabel}</span>
          )}
          {product?.tag && <span className="pdp-head__tag">{product.tag}</span>}
        </div>
      )}

      <div className="pdp-head__title-row">
        {product?.name && <h1 className="pdp-head__title">{product.name}</h1>}
        {showInlineFavorite && (
          <FavoriteButton
            productId={product?.id}
            productName={product?.name}
            variant="icon"
            className="pdp-head__fav"
          />
        )}
      </div>

      {formattedPrice && <p className="pdp-head__price">{formattedPrice}</p>}
    </div>
  );
}

export default function ProductInformation({ product }) {
  const specs = [];
  if (product?.sku) {
    specs.push({ label: 'SKU', value: product.sku });
  }
  if (product?.weight !== undefined && product?.weight !== null && product?.weight !== '') {
    specs.push({ label: 'Weight', value: formatWeight(product.weight) });
  }
  if (product?.wastage !== undefined && product?.wastage !== null && product?.wastage !== '') {
    specs.push({ label: 'Wastage', value: `${product.wastage}%` });
  }
  if (typeof product?.makingCharge === 'number' && Number.isFinite(product.makingCharge)) {
    specs.push({ label: 'Making Charge', value: formatInrPrice(product.makingCharge) });
  }
  const categoryLabel = product?.category || product?.categoryName || '';
  if (categoryLabel) {
    specs.push({ label: 'Category', value: categoryLabel });
  }

  const hasContent = Boolean(product?.description) || specs.length > 0;
  if (!hasContent) return null;

  return (
    <div className="pdp-info">
      {product?.description && (
        <p className="pdp-info__description">{product.description}</p>
      )}

      {specs.length > 0 && (
        <dl className="pdp-specs">
          {specs.map((spec) => (
            <div key={spec.label} className="pdp-specs__row">
              <dt>{spec.label}</dt>
              <dd>{spec.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
