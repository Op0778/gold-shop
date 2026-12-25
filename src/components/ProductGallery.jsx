import { useEffect, useMemo, useState } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { getProductImages } from '../data/categories';
import ProductImageZoom from './ProductImageZoom';

export default function ProductGallery({ product }) {
  const allPaths = useMemo(() => getProductImages(product), [product]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [brokenPaths, setBrokenPaths] = useState(() => new Set());

  useEffect(() => {
    setSelectedIndex(0);
    setBrokenPaths(new Set());
  }, [product?.id]);

  const validPaths = useMemo(
    () => allPaths.filter((src) => !brokenPaths.has(src)),
    [allPaths, brokenPaths]
  );

  const safeIndex = Math.min(selectedIndex, Math.max(0, validPaths.length - 1));
  const activeImage = validPaths[safeIndex] || null;
  const hasMultiple = validPaths.length > 1;

  const handleImgError = (src) => {
    setBrokenPaths((prev) => {
      if (prev.has(src)) return prev;
      const next = new Set(prev);
      next.add(src);
      return next;
    });
  };

  const handlePrev = () => {
    if (!hasMultiple) return;
    setSelectedIndex((prev) => (prev - 1 + validPaths.length) % validPaths.length);
  };

  const handleNext = () => {
    if (!hasMultiple) return;
    setSelectedIndex((prev) => (prev + 1) % validPaths.length);
  };

  return (
    <div className="pdp-gallery">
      <div className="pdp-gallery__stage">
        {activeImage ? (
          <ProductImageZoom
            src={activeImage}
            alt={product?.name || 'Jewellery product'}
            onError={() => handleImgError(activeImage)}
          />
        ) : (
          <div className="plp-card__fallback" role="img" aria-label="Image unavailable">
            <span className="plp-card__fallback-mark" aria-hidden="true" />
            <span className="plp-card__fallback-text">Image Unavailable</span>
          </div>
        )}

        {hasMultiple && (
          <>
            <button
              type="button"
              className="pdp-gallery__nav pdp-gallery__nav--prev"
              onClick={handlePrev}
              aria-label="Previous image"
            >
              <FiChevronLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              className="pdp-gallery__nav pdp-gallery__nav--next"
              onClick={handleNext}
              aria-label="Next image"
            >
              <FiChevronRight aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {hasMultiple && (
        <div className="pdp-gallery__thumbs" role="tablist" aria-label="Product images">
          {validPaths.map((src, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={src}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`pdp-gallery__thumb${isActive ? ' is-active' : ''}`}
                onClick={() => setSelectedIndex(idx)}
                aria-label={`View image ${idx + 1}`}
              >
                <img
                  src={src}
                  alt={`${product?.name || 'Product'} view ${idx + 1}`}
                  loading="lazy"
                  decoding="async"
                  onError={() => handleImgError(src)}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
