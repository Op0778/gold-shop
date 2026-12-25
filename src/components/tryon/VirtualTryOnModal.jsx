import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { getProductImages } from '../../data/categories';
import { resolveTryOnCategory } from '../../config/tryOnConfig';
import {
  generateVirtualTryOn,
  validateCustomerPhoto,
} from '../../services/virtualTryOnService';
import PhotoUploader from './PhotoUploader';
import TryOnPreview from './TryOnPreview';
import TryOnResult from './TryOnResult';
import '../../styles/tryon.css';

export default function VirtualTryOnModal({ isOpen, onClose, product }) {
  const categoryRule = useMemo(() => resolveTryOnCategory(product), [product]);
  const productImages = useMemo(() => getProductImages(product), [product]);

  const [thumbIdx, setThumbIdx] = useState(0);
  const [customerFile, setCustomerFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploadError, setUploadError] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [resultUrl, setResultUrl] = useState(null);
  const [resultIsObjectUrl, setResultIsObjectUrl] = useState(false);
  const [apiFeedback, setApiFeedback] = useState(null);

  const abortRef = useRef(null);

  const revokeUrl = (url) => {
    if (url && typeof url === 'string' && url.startsWith('blob:')) {
      URL.revokeObjectURL(url);
    }
  };

  // Clear ALL temporary personal image data safely (never persisted in localStorage).
  const clearAllTemporaryData = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }

    setPreviewUrl((prev) => {
      revokeUrl(prev);
      return null;
    });

    setResultUrl((prev) => {
      if (prev && resultIsObjectUrl) revokeUrl(prev);
      return null;
    });

    setResultIsObjectUrl(false);
    setCustomerFile(null);
    setUploadError('');
    setApiFeedback(null);
    setIsGenerating(false);
  }, [resultIsObjectUrl]);

  // Reset thumbnail index when product changes.
  useEffect(() => {
    setThumbIdx(0);
  }, [product?.id]);

  // Clear temporary photo/result whenever modal closes or unmounts.
  useEffect(() => {
    if (!isOpen) {
      clearAllTemporaryData();
      return undefined;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose, clearAllTemporaryData]);

  // Guarantee cleanup of any remaining object URLs on unmount.
  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
      if (previewUrl) revokeUrl(previewUrl);
      if (resultUrl && resultIsObjectUrl) revokeUrl(resultUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isOpen || !product) return null;

  const activeProductImage =
    thumbIdx < productImages.length ? productImages[thumbIdx] : null;

  const handleFileSelected = (file) => {
    const check = validateCustomerPhoto(file);
    if (!check.valid) {
      setUploadError(check.error);
      return;
    }

    // Revoke previous object URLs before allocating new one.
    if (previewUrl) revokeUrl(previewUrl);
    if (resultUrl && resultIsObjectUrl) revokeUrl(resultUrl);

    const nextUrl = URL.createObjectURL(file);
    setUploadError('');
    setApiFeedback(null);
    setResultUrl(null);
    setResultIsObjectUrl(false);
    setCustomerFile(file);
    setPreviewUrl(nextUrl);
  };

  const handleRemovePhoto = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (previewUrl) revokeUrl(previewUrl);
    if (resultUrl && resultIsObjectUrl) revokeUrl(resultUrl);

    setPreviewUrl(null);
    setResultUrl(null);
    setResultIsObjectUrl(false);
    setCustomerFile(null);
    setUploadError('');
    setApiFeedback(null);
    setIsGenerating(false);
  };

  const handleGenerate = async () => {
    if (!customerFile || !categoryRule || isGenerating) return;

    const controller = new AbortController();
    abortRef.current = controller;

    setIsGenerating(true);
    setApiFeedback(null);

    try {
      const response = await generateVirtualTryOn(
        customerFile,
        activeProductImage,
        categoryRule,
        {
          signal: controller.signal,
          productName: product.name,
        }
      );

      if (controller.signal.aborted) return;

      if (response.ok) {
        if (resultUrl && resultIsObjectUrl) revokeUrl(resultUrl);
        setResultUrl(response.resultUrl);
        setResultIsObjectUrl(Boolean(response.isObjectUrl));
      } else if (response.status !== 'aborted') {
        setApiFeedback({
          type: response.status === 'not_configured' ? 'info' : 'error',
          message: response.message,
        });
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setIsGenerating(false);
      }
    }
  };

  const handleTryAnotherPhoto = () => {
    if (resultUrl && resultIsObjectUrl) revokeUrl(resultUrl);
    setResultUrl(null);
    setResultIsObjectUrl(false);
    setApiFeedback(null);
  };

  const handleClose = () => {
    clearAllTemporaryData();
    onClose();
  };

  return (
    <div
      className="tryon-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tryon-modal-title"
      onClick={handleClose}
    >
      <div className="tryon-modal" onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          className="tryon-modal__close"
          onClick={handleClose}
          aria-label="Close Virtual Try-On"
        >
          <FiX aria-hidden="true" />
        </button>

        <div className="tryon-modal__grid">
          {/* Left Panel: Heading & Selected Jewellery Reference */}
          <aside className="tryon-sidebar">
            <p className="tryon-sidebar__kicker">Virtual Studio</p>
            <h2 id="tryon-modal-title" className="tryon-sidebar__title">
              Virtual Jewellery Try-On
            </h2>
            <p className="tryon-sidebar__desc">
              See how this jewellery looks on you. Upload your photo to preview your
              selected jewellery.
            </p>

            <div className="tryon-product">
              <div className="tryon-product__thumb">
                {activeProductImage ? (
                  <img
                    src={activeProductImage}
                    alt={product.name}
                    className="tryon-product__img"
                    onError={() => setThumbIdx((prev) => prev + 1)}
                  />
                ) : (
                  <div className="tryon-product__fallback" aria-label="Image unavailable" />
                )}
              </div>

              <div className="tryon-product__info">
                {categoryRule && (
                  <span className="tryon-product__category">{categoryRule.label}</span>
                )}
                <h3 className="tryon-product__name">{product.name}</h3>
              </div>
            </div>

            <p className="tryon-privacy">
              Your photo is used only for this preview session and is never saved in
              browser storage. It is cleared automatically when you close this window.
            </p>
          </aside>

          {/* Right Panel: Upload, Preview, Loading, Error, or Result */}
          <div className="tryon-workspace">
            {!categoryRule ? (
              <div className="tryon-unsupported" role="status">
                <span className="tryon-unsupported__mark" aria-hidden="true" />
                <h3 className="tryon-unsupported__title">Try-On Unavailable</h3>
                <p className="tryon-unsupported__text">
                  Virtual Jewellery Try-On is currently available for Rings, Necklaces,
                  Chains, Bangles, and Earrings. It is not yet available for this category.
                </p>
                <button
                  type="button"
                  className="tryon-btn tryon-btn--secondary"
                  onClick={handleClose}
                >
                  Close
                </button>
              </div>
            ) : resultUrl ? (
              <TryOnResult
                resultUrl={resultUrl}
                originalUrl={previewUrl}
                productName={product.name}
                onTryAnother={handleTryAnotherPhoto}
                onClose={handleClose}
              />
            ) : isGenerating ? (
              <div className="tryon-loading" role="status" aria-live="polite">
                <span className="tryon-spinner" aria-hidden="true" />
                <p className="tryon-loading__text">
                  Creating your virtual jewellery preview…
                </p>
                <p className="tryon-loading__sub">
                  Matching {product.name} to your photograph.
                </p>
              </div>
            ) : !previewUrl ? (
              <PhotoUploader
                instruction={categoryRule.instruction}
                tips={categoryRule.tips}
                error={uploadError}
                onFileSelected={handleFileSelected}
              />
            ) : (
              <div className="tryon-active">
                <TryOnPreview
                  previewUrl={previewUrl}
                  disabled={isGenerating}
                  onReplace={handleFileSelected}
                  onRemove={handleRemovePhoto}
                />

                {uploadError && (
                  <p className="tryon-error" role="alert">
                    {uploadError}
                  </p>
                )}

                {apiFeedback && (
                  <div
                    className={`tryon-feedback tryon-feedback--${apiFeedback.type}`}
                    role={apiFeedback.type === 'error' ? 'alert' : 'status'}
                  >
                    <p>{apiFeedback.message}</p>
                    {apiFeedback.type === 'error' && (
                      <button
                        type="button"
                        className="tryon-inline-btn"
                        onClick={handleGenerate}
                      >
                        Retry
                      </button>
                    )}
                  </div>
                )}

                <div className="tryon-workspace__actions">
                  <button
                    type="button"
                    className="tryon-btn tryon-btn--primary"
                    onClick={handleGenerate}
                    disabled={!customerFile || isGenerating}
                  >
                    Generate Try-On
                  </button>
                  <button
                    type="button"
                    className="tryon-btn tryon-btn--secondary"
                    onClick={handleRemovePhoto}
                  >
                    Try Again
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
