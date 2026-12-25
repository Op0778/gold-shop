import { useCallback, useEffect, useRef } from 'react';

const CONCURRENT_LOADS = 4;
const MAX_RETRIES = 1;

/**
 * Progressive, memory-conscious image sequence preloader.
 * Stores HTMLImageElement references outside React state to avoid
 * re-rendering components as individual frames load or scroll changes.
 */
export function useFrameSequence(urls, { onFrameReady } = {}) {
  const imagesRef = useRef([]);
  const statusRef = useRef([]); // 'idle' | 'loading' | 'loaded' | 'error'
  const retriesRef = useRef([]);
  const onFrameReadyRef = useRef(onFrameReady);
  const cancelledRef = useRef(false);

  useEffect(() => {
    onFrameReadyRef.current = onFrameReady;
  }, [onFrameReady]);

  const getImage = useCallback((index) => {
    if (statusRef.current[index] === 'loaded') {
      return imagesRef.current[index] || null;
    }
    return null;
  }, []);

  /**
   * Returns the requested frame if loaded, otherwise the nearest loaded frame
   * to guarantee zero blank frames or flicker during rapid scrubbing.
   */
  const getBestFrame = useCallback((targetIndex) => {
    const count = urls.length;
    if (count === 0) return null;

    const clamped = Math.max(0, Math.min(count - 1, Math.round(targetIndex)));
    if (statusRef.current[clamped] === 'loaded' && imagesRef.current[clamped]) {
      return { img: imagesRef.current[clamped], index: clamped };
    }

    for (let offset = 1; offset < count; offset += 1) {
      const prev = clamped - offset;
      if (prev >= 0 && statusRef.current[prev] === 'loaded' && imagesRef.current[prev]) {
        return { img: imagesRef.current[prev], index: prev };
      }
      const next = clamped + offset;
      if (next < count && statusRef.current[next] === 'loaded' && imagesRef.current[next]) {
        return { img: imagesRef.current[next], index: next };
      }
    }

    return null;
  }, [urls.length]);

  useEffect(() => {
    const total = urls.length;
    if (total === 0) return undefined;

    cancelledRef.current = false;
    imagesRef.current = new Array(total).fill(null);
    statusRef.current = new Array(total).fill('idle');
    retriesRef.current = new Array(total).fill(0);

    const loadSingleFrame = (index, isHero = false) =>
      new Promise((resolve) => {
        if (cancelledRef.current || statusRef.current[index] === 'loaded') {
          resolve();
          return;
        }

        statusRef.current[index] = 'loading';
        const img = new Image();
        img.decoding = 'async';
        if (isHero && 'fetchPriority' in img) {
          img.fetchPriority = 'high';
        }

        const finalizeSuccess = () => {
          if (cancelledRef.current) {
            resolve();
            return;
          }
          imagesRef.current[index] = img;
          statusRef.current[index] = 'loaded';
          onFrameReadyRef.current?.(index, img);
          resolve();
        };

        const finalizeError = () => {
          if (cancelledRef.current) {
            resolve();
            return;
          }
          const attempts = retriesRef.current[index] || 0;
          if (attempts < MAX_RETRIES) {
            retriesRef.current[index] = attempts + 1;
            statusRef.current[index] = 'idle';
            loadSingleFrame(index, isHero).then(resolve);
            return;
          }
          statusRef.current[index] = 'error';
          imagesRef.current[index] = null;
          resolve();
        };

        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().then(finalizeSuccess).catch(finalizeSuccess);
          } else {
            finalizeSuccess();
          }
        };

        img.onerror = finalizeError;
        img.src = urls[index];
      });

    const preloadRemaining = async () => {
      // Load opening frame first so initial paint is immediate.
      await loadSingleFrame(0, true);
      if (cancelledRef.current) return;

      // Progressive queue in exact sequence order (1..N-1) with bounded concurrency.
      const queue = [];
      for (let i = 1; i < total; i += 1) {
        queue.push(i);
      }

      let cursor = 0;
      const runWorker = async () => {
        while (!cancelledRef.current && cursor < queue.length) {
          const nextIndex = queue[cursor];
          cursor += 1;
          await loadSingleFrame(nextIndex, false);
        }
      };

      const workers = Array.from(
        { length: Math.min(CONCURRENT_LOADS, queue.length) },
        () => runWorker()
      );
      await Promise.all(workers);
    };

    preloadRemaining();

    return () => {
      cancelledRef.current = true;
      // Release image sources and cached references cleanly on unmount.
      for (let i = 0; i < imagesRef.current.length; i += 1) {
        const img = imagesRef.current[i];
        if (img) {
          img.onload = null;
          img.onerror = null;
        }
      }
      imagesRef.current = [];
      statusRef.current = [];
    };
  }, [urls]);

  return { getBestFrame, getImage };
}
