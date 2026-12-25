import { useRef } from 'react';
import { FiRefreshCw, FiTrash2 } from 'react-icons/fi';

export default function TryOnPreview({
  previewUrl,
  disabled = false,
  onReplace,
  onRemove,
}) {
  const inputRef = useRef(null);

  const handleReplaceClick = () => {
    if (disabled || !inputRef.current) return;
    inputRef.current.value = '';
    inputRef.current.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) onReplace(file);
  };

  return (
    <div className="tryon-preview">
      <div className="tryon-preview__stage">
        <img
          src={previewUrl}
          alt="Uploaded photo preview"
          className="tryon-preview__img"
        />
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="tryon-dropzone__input"
        onChange={handleFileChange}
        aria-label="Replace uploaded photo"
      />

      <div className="tryon-preview__controls">
        <button
          type="button"
          className="tryon-inline-btn"
          onClick={handleReplaceClick}
          disabled={disabled}
        >
          <FiRefreshCw aria-hidden="true" />
          <span>Replace Photo</span>
        </button>

        <button
          type="button"
          className="tryon-inline-btn tryon-inline-btn--muted"
          onClick={onRemove}
          disabled={disabled}
        >
          <FiTrash2 aria-hidden="true" />
          <span>Remove Photo</span>
        </button>
      </div>
    </div>
  );
}
