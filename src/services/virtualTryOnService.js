import { TRYON_CONFIG, resolveTryOnCategory } from '../config/tryOnConfig.js';

/**
 * Validates customer-uploaded photo type and size before previewing or sending.
 */
export function validateCustomerPhoto(file) {
  if (!file) {
    return { valid: false, error: 'Please select a photo to upload.' };
  }

  const mime = String(file.type || '').toLowerCase();
  const name = String(file.name || '').toLowerCase();
  const validExt = /\.(jpe?g|png|webp)$/.test(name);
  const validMime = TRYON_CONFIG.acceptedMimeTypes.includes(mime);

  if (!validMime && !validExt) {
    return {
      valid: false,
      error: `Unsupported file format. Please upload a ${TRYON_CONFIG.acceptedExtensionsLabel} image.`,
    };
  }

  if (file.size > TRYON_CONFIG.maxFileSizeBytes) {
    return {
      valid: false,
      error: `Image is too large. Please upload a photo smaller than ${TRYON_CONFIG.maxFileSizeLabel}.`,
    };
  }

  return { valid: true, error: null };
}

/**
 * Sends the actual customer image, selected product reference image, and
 * category-specific placement guidance to the configured backend AI service.
 *
 * Privacy:
 * - Never persists customer or generated images to localStorage.
 * - Never logs image contents or data URLs.
 * - Never fabricates or returns the input image as a fake AI result.
 *
 * Expected backend response:
 *   Option A: JSON { resultImageUrl: string } (or { imageUrl } / { image })
 *   Option B: Raw image/* binary response (converted to a temporary Object URL)
 */
export async function generateVirtualTryOn(
  customerImage,
  productImage,
  category,
  { signal, productName } = {}
) {
  if (!customerImage) {
    return {
      ok: false,
      status: 'invalid_input',
      message: 'Please upload a valid photograph before generating a preview.',
    };
  }

  if (!productImage) {
    return {
      ok: false,
      status: 'invalid_input',
      message: 'The selected jewellery reference image is unavailable.',
    };
  }

  const categoryRule =
    typeof category === 'object' && category?.key
      ? category
      : resolveTryOnCategory({ categorySlug: category });

  if (!categoryRule) {
    return {
      ok: false,
      status: 'unsupported_category',
      message: 'Virtual Try-On is currently unavailable for this jewellery category.',
    };
  }

  const endpoint = TRYON_CONFIG.apiEndpoint?.trim();
  if (!endpoint) {
    return {
      ok: false,
      status: 'not_configured',
      message:
        'AI Try-On service is not configured yet. Connect your secure backend AI endpoint via VITE_TRYON_API_URL to generate real virtual previews.',
    };
  }

  try {
    const formData = new FormData();
    formData.append('customerImage', customerImage);
    formData.append('productImageUrl', productImage);
    formData.append('category', categoryRule.key);
    formData.append('placementDirective', categoryRule.placementDirective);
    if (productName) {
      formData.append('productName', productName);
    }

    // Attempt to attach the actual reference product image binary alongside its URL
    // so server-side AI pipelines can pass the exact visual directly to the model.
    try {
      const refResponse = await fetch(productImage, { signal });
      if (refResponse.ok) {
        const refBlob = await refResponse.blob();
        if (refBlob.type.startsWith('image/')) {
          formData.append('productImage', refBlob, 'reference-product');
        }
      }
    } catch {
      // Backend can still fetch productImageUrl directly if browser fetch is blocked.
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      body: formData,
      signal,
    });

    if (!response.ok) {
      let errorMessage =
        'Unable to generate your virtual try-on preview right now. Please try again.';
      try {
        const errPayload = await response.json();
        if (errPayload?.message) errorMessage = errPayload.message;
      } catch {
        // Keep generic error message when server body is non-JSON.
      }
      return { ok: false, status: 'api_error', message: errorMessage };
    }

    const contentType = response.headers.get('content-type') || '';

    if (contentType.startsWith('image/')) {
      const resultBlob = await response.blob();
      const objectUrl = URL.createObjectURL(resultBlob);
      return { ok: true, resultUrl: objectUrl, isObjectUrl: true };
    }

    const payload = await response.json();
    const resultUrl = payload?.resultImageUrl || payload?.imageUrl || payload?.image;
    if (!resultUrl || typeof resultUrl !== 'string') {
      return {
        ok: false,
        status: 'invalid_response',
        message: 'The AI Try-On service returned an unexpected response. Please try again.',
      };
    }

    return { ok: true, resultUrl, isObjectUrl: false };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return { ok: false, status: 'aborted', message: '' };
    }
    return {
      ok: false,
      status: 'network_error',
      message:
        'Could not reach the AI Try-On service. Please check your connection and try again.',
    };
  }
}
