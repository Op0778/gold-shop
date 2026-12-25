import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatInrPrice, getProductImages } from '../data/categories';
import FavoriteButton from './FavoriteButton';

export default function ProductCard({ product }) {
  // Ordered strictly from this product's own original paths in collectionData.js.
  const candidateImages = useMemo(() => getProductImages(product), [product]);
  const [imgIndex, setImgIndex] = useState(0);

  const allFailed = imgIndex >= candidateImages.length;
  const imageSrc = !allFailed ? candidateImages[imgIndex] : null;
  const formattedPrice = formatInrPrice(product?.price);

  const handleImageError = () => {
    setImgIndex((prev) => prev + 1);
  };

  return (
    <article className="plp-card" data-product-id={product?.id}>
      <div className="plp-card__media-wrap">
        <Link
          to={`/product/${product?.id}`}
          className="plp-card__link"
          aria-label={`View ${product?.name || 'product'}`}
        >
          <div className="plp-card__media">
            {imageSrc ? (
              <img
                src={imageSrc}
                alt={product?.name || 'Jewellery piece'}
                loading="lazy"
                decoding="async"
                className="plp-card__img"
                onError={handleImageError}
              />
            ) : (
              <div className="plp-card__fallback" role="img" aria-label="Image unavailable">
                <span className="plp-card__fallback-mark" aria-hidden="true" />
                <span className="plp-card__fallback-text">Image Unavailable</span>
              </div>
            )}
          </div>

          {(product?.name || formattedPrice) && (
            <div className="plp-card__body">
              {product?.name && <h2 className="plp-card__name">{product.name}</h2>}
              {formattedPrice && <p className="plp-card__price">{formattedPrice}</p>}
            </div>
          )}
        </Link>

        <FavoriteButton
          productId={product?.id}
          productName={product?.name}
          variant="card"
          className="plp-card__fav"
        />
      </div>
    </article>
  );
}
