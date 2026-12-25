import { useCallback, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import CollectionItem from './CollectionItem';
import '../styles/collections.css';

gsap.registerPlugin(ScrollTrigger);

const HORIZONTAL_SCROLL_CONFIG = {
  scrubSmoothness: 0.6,
  // Slight multiplier gives a calm, weighted luxury glide relative to track overflow.
  scrollDistanceMultiplier: 1.15,
};

export default function CollectionSection({
  collections = [],
  isLoading = false,
  error = null,
  id = 'collection',
}) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const progressFillRef = useRef(null);
  const imageRefreshTimerRef = useRef(null);

  const count = Array.isArray(collections) ? collections.length : 0;

  const handleImageLoad = useCallback(() => {
    window.clearTimeout(imageRefreshTimerRef.current);
    imageRefreshTimerRef.current = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);
  }, []);

  const updateProgressBar = useCallback((progress) => {
    if (!progressFillRef.current) return;
    const clamped = Math.max(0, Math.min(1, progress));
    progressFillRef.current.style.transform = `scaleX(${clamped})`;
  }, []);

  useLayoutEffect(() => {
    if (isLoading || error || count === 0) return undefined;

    const section = sectionRef.current;
    const stage = stageRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!section || !stage || !viewport || !track) return undefined;

    const getHorizontalDistance = () =>
      Math.max(0, Math.ceil(track.scrollWidth - viewport.clientWidth));

    const getScrollEndDistance = () =>
      Math.round(getHorizontalDistance() * HORIZONTAL_SCROLL_CONFIG.scrollDistanceMultiplier);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scrubValue = prefersReducedMotion ? true : HORIZONTAL_SCROLL_CONFIG.scrubSmoothness;

    const ctx = gsap.context(() => {
      gsap.set(track, { x: 0 });
      updateProgressBar(0);

      gsap.to(track, {
        x: () => -getHorizontalDistance(),
        ease: 'none',
        scrollTrigger: {
          // Keep existing trigger ID so Navbar & App resolve exact start position untouched.
          id: 'collections-vertical-scroll',
          trigger: section,
          pin: stage,
          pinSpacing: true,
          start: 'top top',
          end: () => `+=${Math.max(0, getScrollEndDistance())}`,
          scrub: scrubValue,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: -1, // Calculate Hero pin-spacer before Collections
          onUpdate: (self) => {
            updateProgressBar(self.progress);
          },
          onRefresh: (self) => {
            updateProgressBar(self.progress);
          },
        },
      });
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
        ScrollTrigger.refresh();
      }, delay);
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, { passive: true });

    return () => {
      window.clearTimeout(resizeTimer);
      window.clearTimeout(imageRefreshTimerRef.current);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      ctx.revert();
    };
  }, [count, error, isLoading, updateProgressBar]);

  if (isLoading) {
    return (
      <section id={id} ref={sectionRef} className="col-section col-section--state" aria-busy="true">
        <div className="col-state">
          <span className="col-state__diamond" aria-hidden="true" />
          <p className="col-state__text">Loading Collections…</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id={id} ref={sectionRef} className="col-section col-section--state">
        <div className="col-state" role="alert">
          <span className="col-state__diamond" aria-hidden="true" />
          <p className="col-state__text">Unable to load collections right now.</p>
        </div>
      </section>
    );
  }

  if (count === 0) {
    return (
      <section id={id} ref={sectionRef} className="col-section col-section--state">
        <div className="col-state">
          <span className="col-state__diamond" aria-hidden="true" />
          <p className="col-state__text">No collections available at the moment.</p>
        </div>
      </section>
    );
  }

  return (
    <section
      id={id}
      ref={sectionRef}
      className="col-section"
      aria-label="Jewellery Collections"
    >
      <div ref={stageRef} className="col-h-stage">
        <header className="col-h-header">
          <h2 className="col-h-header__title">Collections</h2>
          <span className="col-h-header__rule" aria-hidden="true" />
        </header>

        <div ref={viewportRef} className="col-h-viewport">
          <div ref={trackRef} className="col-h-track">
            {collections.map((collection, index) => (
              <CollectionItem
                key={collection.id}
                collection={collection}
                index={index}
                onImageLoad={handleImageLoad}
              />
            ))}
          </div>
        </div>

        <div className="col-h-progress">
          <div className="col-h-progress__track" aria-hidden="true">
            <div ref={progressFillRef} className="col-h-progress__fill" />
          </div>
          <Link to="/collection/all" className="col-h-all-link">
            All Products
          </Link>
        </div>
      </div>
    </section>
  );
}
