import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  FRAME_ASPECT_RATIO,
  FRAME_COUNT,
  FRAME_NATIVE_HEIGHT,
  FRAME_NATIVE_WIDTH,
  FRAME_URLS,
  SCROLL_CONFIG,
} from '../data/frameConfig';
import { useFrameSequence } from '../hooks/useFrameSequence';

gsap.registerPlugin(ScrollTrigger);

function computeRenderRect(viewW, viewH, imgW = FRAME_NATIVE_WIDTH, imgH = FRAME_NATIVE_HEIGHT) {
  const safeW = imgW || FRAME_NATIVE_WIDTH;
  const safeH = imgH || FRAME_NATIVE_HEIGHT;
  const imgRatio = safeW / safeH;
  const viewRatio = viewW / Math.max(1, viewH);

  // Full-screen cover scaling on every viewport (mobile, tablet, desktop)
  // preserves aspect ratio while filling 100% width and height with zero bars.
  let drawW;
  let drawH;
  if (viewRatio > imgRatio) {
    drawW = viewW;
    drawH = viewW / imgRatio;
  } else {
    drawH = viewH;
    drawW = viewH * imgRatio;
  }

  const drawX = (viewW - drawW) * 0.5;
  // Slightly higher anchor on ultra-wide monitors keeps bangles and storefront signage centered.
  const yBias = viewRatio > 1.95 ? 0.42 : 0.5;
  const drawY = (viewH - drawH) * yBias;

  return { drawX, drawY, drawW, drawH };
}

function getScrollDistance() {
  const isCompact = window.innerWidth < 768;
  const pxPerFrame = isCompact
    ? SCROLL_CONFIG.mobilePxPerFrame
    : SCROLL_CONFIG.desktopPxPerFrame;
  const raw = Math.max(1, FRAME_COUNT - 1) * pxPerFrame;
  return Math.max(SCROLL_CONFIG.minScrollDistance, Math.min(SCROLL_CONFIG.maxScrollDistance, raw));
}

export default function CinematicScroll({ onNavbarVisibilityChange } = {}) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const welcomeRef = useRef(null);

  const playheadRef = useRef({ frame: 0 });
  const lastDrawnIndexRef = useRef(-1);
  const lastNavbarVisibleRef = useRef(null);
  const onNavbarVisibilityChangeRef = useRef(onNavbarVisibilityChange);
  const rafIdRef = useRef(null);
  const viewportRef = useRef({ width: 0, height: 0, dpr: 1 });

  useEffect(() => {
    onNavbarVisibilityChangeRef.current = onNavbarVisibilityChange;
  }, [onNavbarVisibilityChange]);

  const renderFrameToCanvas = useCallback((targetIndex, getBestFrameFn, force = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const roundedTarget = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(targetIndex)));
    const match = getBestFrameFn(roundedTarget);
    if (!match) return;

    if (!force && match.index === lastDrawnIndexRef.current) {
      return;
    }

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const { width: viewW, height: viewH } = viewportRef.current;
    if (viewW === 0 || viewH === 0) return;

    const { img, index: drawnIndex } = match;
    const { drawX, drawY, drawW, drawH } = computeRenderRect(
      viewW,
      viewH,
      img.naturalWidth || FRAME_NATIVE_WIDTH,
      img.naturalHeight || FRAME_NATIVE_HEIGHT
    );

    // Single solid theme background color wherever empty space is unavoidable.
    ctx.fillStyle = SCROLL_CONFIG.studioBackdropHex;
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    lastDrawnIndexRef.current = drawnIndex;

    const shouldShowNavbar = drawnIndex >= SCROLL_CONFIG.nameboardStartFrame;
    if (shouldShowNavbar !== lastNavbarVisibleRef.current) {
      lastNavbarVisibleRef.current = shouldShowNavbar;
      onNavbarVisibilityChangeRef.current?.(shouldShowNavbar);
    }
  }, []);

  const syncStageLayout = useCallback(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const rect = stage.getBoundingClientRect();
    const viewW = Math.max(1, Math.round(rect.width));
    const viewH = Math.max(1, Math.round(rect.height));
    const viewRatio = viewW / Math.max(1, viewH);
    const isPortrait = viewRatio < SCROLL_CONFIG.containAspectThreshold;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    viewportRef.current = { width: viewW, height: viewH, dpr };

    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    canvas.style.width = `${viewW}px`;
    canvas.style.height = `${viewH}px`;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Expose visible screen bounds so WELCOME TO centers cleanly and clears the mobile navbar.
    const { drawX, drawY, drawW, drawH } = computeRenderRect(
      viewW,
      viewH,
      FRAME_NATIVE_WIDTH,
      FRAME_NATIVE_HEIGHT
    );
    const visibleTop = Math.max(0, drawY);
    const visibleBottom = Math.min(viewH, drawY + drawH);
    const visibleHeight = Math.max(1, visibleBottom - visibleTop);
    const isCompactViewport = viewW < 768 && isPortrait;
    const safeTextTop = isCompactViewport
      ? Math.max(76, visibleHeight * 0.09)
      : visibleTop + visibleHeight * 0.055;

    stage.style.setProperty('--frame-left', `${Math.max(0, drawX)}px`);
    stage.style.setProperty('--frame-width', `${Math.min(viewW, drawW)}px`);
    stage.style.setProperty('--welcome-top', `${safeTextTop}px`);
    stage.style.setProperty('--frame-ratio', `${FRAME_ASPECT_RATIO}`);
  }, []);

  const getBestFrameRef = useRef(() => null);
  const firstFrameRefreshedRef = useRef(false);

  const handleFrameReady = useCallback(
    (loadedIndex) => {
      const target = Math.round(playheadRef.current.frame);
      if (
        lastDrawnIndexRef.current === -1 ||
        loadedIndex === target ||
        Math.abs(loadedIndex - target) < Math.abs(lastDrawnIndexRef.current - target)
      ) {
        renderFrameToCanvas(target, getBestFrameRef.current, true);
      }

      if (loadedIndex === 0 && !firstFrameRefreshedRef.current) {
        firstFrameRefreshedRef.current = true;
        ScrollTrigger.refresh();
      }
    },
    [renderFrameToCanvas]
  );

  const { getBestFrame } = useFrameSequence(FRAME_URLS, {
    onFrameReady: handleFrameReady,
  });

  useEffect(() => {
    getBestFrameRef.current = getBestFrame;
  }, [getBestFrame]);

  useEffect(() => {
    if (FRAME_COUNT === 0) return undefined;

    ScrollTrigger.config({ ignoreMobileResize: true });

    const section = sectionRef.current;
    const stage = stageRef.current;
    const welcome = welcomeRef.current;
    if (!section || !stage || !welcome) return undefined;

    const scheduleRender = (force = false) => {
      if (rafIdRef.current !== null && !force) return;
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
      rafIdRef.current = window.requestAnimationFrame(() => {
        rafIdRef.current = null;
        renderFrameToCanvas(playheadRef.current.frame, getBestFrameRef.current, force);
      });
    };

    syncStageLayout();
    renderFrameToCanvas(0, getBestFrameRef.current, true);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scrubValue = prefersReducedMotion ? true : SCROLL_CONFIG.scrubSmoothness;
    const maxFrameIndex = Math.max(1, FRAME_COUNT - 1);
    const { fadeInStart, fadeInDuration, holdEnd, fadeOutEnd } = SCROLL_CONFIG.welcomeTiming;

    const ctx = gsap.context(() => {
      // Master timeline duration matches frame count so time t === exact 0-indexed frame number.
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          pin: stage,
          start: 'top top',
          end: () => `+=${getScrollDistance()}`,
          scrub: scrubValue,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: () => {
            scheduleRender(false);
          },
          onRefresh: () => {
            syncStageLayout();
            scheduleRender(true);
          },
        },
      });

      timeline.to(
        playheadRef.current,
        {
          frame: maxFrameIndex,
          duration: maxFrameIndex,
          ease: 'none',
        },
        0
      );

      // WELCOME TO fades in precisely as the bangles begin their main forward movement.
      const isCompact = window.innerWidth <= 640;
      const startTrack = isCompact ? '0.32em' : '0.42em';
      const restTrack = isCompact ? '0.28em' : '0.36em';
      const endTrack = isCompact ? '0.34em' : '0.44em';

      timeline.fromTo(
        welcome,
        { opacity: 0, y: 12, scale: 0.985, letterSpacing: startTrack, textIndent: startTrack },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          letterSpacing: restTrack,
          textIndent: restTrack,
          duration: fadeInDuration,
          ease: 'power2.out',
        },
        fadeInStart
      );

      timeline.to(
        welcome,
        {
          y: -4,
          duration: Math.max(0.1, holdEnd - (fadeInStart + fadeInDuration)),
          ease: 'none',
        },
        fadeInStart + fadeInDuration
      );

      timeline.to(
        welcome,
        {
          opacity: 0,
          y: -14,
          scale: 1.015,
          letterSpacing: endTrack,
          textIndent: endTrack,
          duration: Math.max(0.1, fadeOutEnd - holdEnd),
          ease: 'power2.in',
        },
        holdEnd
      );
    }, section);

    if (document.fonts && typeof document.fonts.ready?.then === 'function') {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }

    let resizeTimer = null;
    const handleResize = (event) => {
      window.clearTimeout(resizeTimer);
      const delay = event?.type === 'orientationchange' ? 200 : 120;
      resizeTimer = window.setTimeout(() => {
        syncStageLayout();
        scheduleRender(true);
        ScrollTrigger.refresh();
      }, delay);
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, { passive: true });

    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      lastDrawnIndexRef.current = -1;
      lastNavbarVisibleRef.current = null;
      firstFrameRefreshedRef.current = false;
      ctx.revert();
    };
  }, [renderFrameToCanvas, syncStageLayout]);

  return (
    <main ref={sectionRef} className="cinematic-experience">
      <section ref={stageRef} className="cinematic-stage">
        <canvas ref={canvasRef} className="cinematic-canvas" aria-hidden="true" />
        <div className="welcome-overlay">
          <h1 ref={welcomeRef} className="welcome-title">

          </h1>
        </div>
      </section>
    </main>
  );
}
