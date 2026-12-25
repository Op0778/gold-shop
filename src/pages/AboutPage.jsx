import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { translateTexts } from '../services/translateService';
import '../styles/about.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Single source of truth for the About Page (English original text).
 * Tamil translations are generated automatically via translateService
 * and cached — no separate Tamil dataset is maintained here.
 */
const ABOUT_SOURCE = {
  label: 'ABOUT US',
  heading: 'Our Story',
  paragraphs: [
    'Our growth is entirely because of our customers. “Jewellery Shop Name” has earned a prominent place as a trusted jewellery showroom in Madurai. Since our establishment in 2008, we have been committed to offering unique and personalized service to every customer. We design and craft new jewellery collections according to the latest trends and provide them directly to our customers. We carefully select the best designs from leading jewellery factories across major cities in India and bring them to Madurai. We are the first in South Tamil Nadu to introduce high-quality Ruby and Emerald jewellery over 12 years ago. Our primary goal is to create jewellery with excellent craftsmanship. All gold ornaments purchased from us are verified and certified by the Government Hallmarking Authority. Friendly hospitality, dedicated service, and customer satisfaction are our core values.',
    'Gold is widely used during auspicious occasions because of its bright yellow color and shine. It does not rust or lose its color, which is why it is ideal for jewellery and currency. Gold is measured using the unit called “Carat.” 24-carat gold is 999.9 pure but cannot be used to make jewellery. In India, jewellery is typically made in 22, 18, and 14 carats. 22-carat gold consists of 91.6% gold mixed with silver and copper. It is estimated that around 186,700 tons of gold exist worldwide. More than half of the world’s gold comes from South America. Gold is also found abundantly in Canada, Australia, and Korea. Every country’s central bank issues currency based on their national gold reserves. China is the world’s largest producer of gold. Gold is an excellent conductor of heat and electricity. It dissolves only in "Aqua Regia," a special chemical mixture. The United States has the highest gold reserves (8,135 tons), while India holds the 10th place with 567 tons.',
    'After using gold jewellery, gently wipe it with a soft white cloth to maintain its shine for a long time. Store your jewellery only in the exclusive boxes we provide. Do not stack diamond jewellery on top of each other. If you need to refurbish or polish your gold items, bring them to our showroom—we will polish them within 5 days. Jewellery used daily, such as chains, earrings, and bangles, can be cleaned once a month using lukewarm water. Avoid allowing perfumes or chemicals to come into direct contact with the jewellery. If jewellery is exposed to mercury or any harmful chemicals, immediately rinse it in water, keep it separately, and bring it to us for inspection.',
  ],
};

const PARAGRAPH_IDS = ['story-01', 'story-02', 'story-03'];

const LANGUAGE_OPTIONS = [
  { code: 'en', label: 'English' },
  { code: 'ta', label: 'தமிழ்' },
];

export default function AboutPage() {
  const pageRef = useRef(null);
  const [language, setLanguage] = useState('en');
  const [translatedContent, setTranslatedContent] = useState(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationError, setTranslationError] = useState(false);

  const isTamil = language === 'ta' && translatedContent !== null;
  const content = isTamil ? translatedContent : ABOUT_SOURCE;

  // Trigger automatic English -> Tamil translation only when user selects தமிழ்.
  useEffect(() => {
    if (language === 'en') {
      setIsTranslating(false);
      setTranslationError(false);
      return undefined;
    }

    // Reuse in-memory React state if already translated in this mount.
    if (translatedContent) {
      setTranslationError(false);
      return undefined;
    }

    const controller = new AbortController();
    let active = true;

    setIsTranslating(true);
    setTranslationError(false);

    const sourceTexts = [
      ABOUT_SOURCE.label,
      ABOUT_SOURCE.heading,
      ...ABOUT_SOURCE.paragraphs,
    ];

    translateTexts(sourceTexts, {
      sourceLang: 'en',
      targetLang: 'ta',
      signal: controller.signal,
    })
      .then((results) => {
        if (!active) return;
        const [label, heading, ...paragraphs] = results;
        setTranslatedContent({ label, heading, paragraphs });
        setIsTranslating(false);
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        // Gracefully retain original English content when translation fails.
        setTranslationError(true);
        setIsTranslating(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [language, translatedContent]);

  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!page) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      // Calm opening reveal for the editorial header.
      gsap.from('.about-hero__reveal', {
        opacity: 0,
        y: 18,
        duration: 0.9,
        ease: 'power2.out',
        stagger: 0.12,
        clearProps: 'opacity,transform',
      });

      // Scroll-driven reveal for each of the three paragraphs (reverses naturally on scroll up).
      const chapters = gsap.utils.toArray('.about-chapter', page);
      chapters.forEach((chapter, idx) => {
        const rule = chapter.querySelector('.about-chapter__rule');
        const text = chapter.querySelector('.about-chapter__text');

        if (rule) {
          gsap.fromTo(
            rule,
            { scaleX: 0, transformOrigin: 'left center' },
            {
              scaleX: 1,
              duration: 0.95,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: chapter,
                start: idx === 0 ? 'top 95%' : 'top 86%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        }

        if (text) {
          gsap.fromTo(
            text,
            { opacity: 0, y: 26 },
            {
              opacity: 1,
              y: 0,
              duration: 1.0,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: chapter,
                start: idx === 0 ? 'top 95%' : 'top 86%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        }
      });
    }, page);

    if (document.fonts && typeof document.fonts.ready?.then === 'function') {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }

    return () => {
      ctx.revert();
    };
  }, []);

  // Recalculate trigger coordinates cleanly if paragraph height changes on language toggle.
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [content]);

  return (
    <main ref={pageRef} className="about-page" lang={isTamil ? 'ta' : 'en'}>
      <div className="about-container">
        <div className="about-lang-bar about-hero__reveal">
          <div className="about-lang-switch" role="group" aria-label="Language selector">
            {LANGUAGE_OPTIONS.map((option, idx) => {
              const isActive = language === option.code;
              return (
                <span key={option.code} className="about-lang-switch__item">
                  <button
                    type="button"
                    className={`about-lang-switch__btn${isActive ? ' is-active' : ''}`}
                    aria-pressed={isActive}
                    disabled={isTranslating && option.code === 'ta'}
                    onClick={() => setLanguage(option.code)}
                  >
                    {option.label}
                  </button>
                  {idx < LANGUAGE_OPTIONS.length - 1 && (
                    <span className="about-lang-switch__sep" aria-hidden="true">
                      |
                    </span>
                  )}
                </span>
              );
            })}
          </div>

          {isTranslating && (
            <p className="about-lang-status" role="status" aria-live="polite">
              Translating to Tamil…
            </p>
          )}

          {translationError && language === 'ta' && (
            <p className="about-lang-status about-lang-status--error" role="status" aria-live="polite">
              Translation is currently unavailable. Showing original English text.
            </p>
          )}
        </div>

        <header className="about-hero">
          <p className="about-hero__label about-hero__reveal">{content.label}</p>
          <h1 className="about-hero__title about-hero__reveal">{content.heading}</h1>
          <div className="about-hero__ornament about-hero__reveal" aria-hidden="true">
            <span className="about-hero__line" />
            <span className="about-hero__diamond" />
            <span className="about-hero__line" />
          </div>
        </header>

        <section
          className={`about-story${isTranslating ? ' is-translating' : ''}`}
          aria-label={content.heading}
        >
          {content.paragraphs.map((text, idx) => (
            <article key={PARAGRAPH_IDS[idx]} className="about-chapter">
              <span className="about-chapter__rule" aria-hidden="true" />
              <div className="about-chapter__body">
                <p className="about-chapter__text">{text}</p>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
