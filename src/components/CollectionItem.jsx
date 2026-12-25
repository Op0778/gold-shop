import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

export default function CollectionItem({ collection, index, onImageLoad }) {
  const candidateImages = useMemo(() => {
    const list = [];
    if (collection.image) list.push(collection.image);
    if (Array.isArray(collection.fallbackImages)) {
      collection.fallbackImages.forEach((src) => {
        if (src && !list.includes(src)) list.push(src);
      });
    }
    return list;
  }, [collection.image, collection.fallbackImages]);

  const [imgIndex, setImgIndex] = useState(0);
  const allFailed = imgIndex >= candidateImages.length;
  const currentSrc = !allFailed ? candidateImages[imgIndex] : null;

  const handleError = () => {
    setImgIndex((prev) => prev + 1);
  };

  const targetPath = collection.slug ? `/collection/${collection.slug}` : '/collection/all';

  return (
    <article
      className="col-item"
      data-collection-id={collection.id}
      data-collection-slug={collection.slug || ''}
    >
      <Link
        to={targetPath}
        className="col-item__link"
        aria-label={`Browse ${collection.name}`}
      >
        <div className="col-item__frame">
          {currentSrc ? (
            <img
              src={currentSrc}
              alt={collection.name}
              loading={index < 4 ? 'eager' : 'lazy'}
              decoding="async"
              className="col-item__img"
              onLoad={onImageLoad}
              onError={handleError}
            />
          ) : (
            <div className="col-item__placeholder" role="img" aria-label="Image unavailable" />
          )}
        </div>

        <h3 className="col-item__name">{collection.name}</h3>
      </Link>
    </article>
  );
}
