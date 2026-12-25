const BASE_URL = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

export const FRAME_COUNT = 61;

export const FRAME_URLS = Array.from(
  { length: FRAME_COUNT },
  (_, index) =>
    `${BASE_URL}images/gold-e-jpg-frames/ezgif-frame-${String(index + 1).padStart(3, '0')}.jpg`
);

// Source dimensions verified across all 61 new frames (1280x720)
export const FRAME_NATIVE_WIDTH = 1280;
export const FRAME_NATIVE_HEIGHT = 720;
export const FRAME_ASPECT_RATIO = FRAME_NATIVE_WIDTH / FRAME_NATIVE_HEIGHT;

// Scroll & cinematic timing configuration (0-indexed frame units: 0..60)
export const SCROLL_CONFIG = {
  // Pixels of scroll per frame transition on desktop/tablet (60 * 65 = 3900px)
  desktopPxPerFrame: 65,
  // Pixels of scroll per frame transition on mobile (60 * 50 = 3000px)
  mobilePxPerFrame: 50,
  minScrollDistance: 2400,
  maxScrollDistance: 4600,
  // GSAP ScrollTrigger scrub damping (seconds)
  scrubSmoothness: 0.45,
  // Threshold below which contain-fit preserves the full 16:9 composition
  containAspectThreshold: 1.15,
  // Backdrop tones matched to theme
  studioBackdropHex: '#FEFEFE',
  cinemaBackdropRgb: [17, 14, 10],
  // Preserves the same ~47% scroll progress navbar reveal threshold as the previous animation
  nameboardStartFrame: 28,
  // Timeline timing kept strictly within 0..60 frame units
  welcomeTiming: {
    fadeInStart: 9.0,
    fadeInDuration: 1.6,
    holdEnd: 13.4,
    fadeOutEnd: 16.0,
  },
};
