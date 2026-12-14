import { Fragment, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useSiteData } from '../../hooks/useSiteQueries';
import { useUiStore } from '../../store/useUiStore';
import { pickLocalized, useCopy, useLocale } from '../../i18n/useTranslation';
import { HERO_COPY, SLIDE_INTERVAL_MS } from './heroCopy';

export function HeroScene({ isActive = true }) {
  const { locale } = useLocale();
  const copy = useCopy(HERO_COPY);
  const { data: siteData } = useSiteData();
  const openPricingView = useUiStore((state) => state.openPricingView);
  const prefersReducedMotion = useReducedMotion();

  const [slideIndex, setSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slides = useMemo(() => {
    const cmsSlides = siteData?.hero?.slides;
    if (!Array.isArray(cmsSlides) || cmsSlides.length === 0) {
      return copy.slides;
    }

    const localized = cmsSlides
      .map((item) => {
        const source =
          item && typeof item === 'object' && 'text' in item ? item.text : item;
        return pickLocalized(source, locale, '').trim();
      })
      .filter(Boolean);

    return localized.length > 0 ? localized : copy.slides;
  }, [siteData?.hero?.slides, locale, copy.slides]);

  const slideCount = slides.length;
  const safeIndex = slideIndex < slideCount ? slideIndex : 0;

  useEffect(() => {
    if (!isActive || isPaused || prefersReducedMotion || slideCount <= 1) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slideCount);
    }, SLIDE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isActive, isPaused, prefersReducedMotion, slideCount]);

  const currentSlide = slides[safeIndex] ?? slides[0];

  return (
    <div className="flex w-full flex-1 flex-col justify-end pt-28 pb-1 sm:pt-32 lg:h-full lg:pt-0 lg:pb-0">
      <div
        className="w-full lg:w-1/2"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={() => setIsPaused(false)}
      >
        <h1 className="sr-only">{copy.brandSrOnly}</h1>

        <div
          aria-live="polite"
          aria-atomic="true"
          className="flex min-h-20 items-end sm:min-h-16 lg:min-h-14"
        >
          <AnimatePresence mode="wait">
            <motion.p
              key={`${locale}-${safeIndex}`}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
              transition={{
                duration: prefersReducedMotion ? 0.14 : 0.34,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="w-full text-[14px] leading-relaxed text-[#D8D2C5]/92 sm:text-[16px]"
            >
              {currentSlide}
            </motion.p>
          </AnimatePresence>
        </div>

        <div
          role="tablist"
          aria-label={copy.slidesAriaLabel}
          className="mt-2.5 flex items-center gap-2"
        >
          {slides.map((_, index) => {
            const selected = index === safeIndex;
            return (
              <button
                key={index}
                type="button"
                role="tab"
                tabIndex={isActive ? 0 : -1}
                aria-selected={selected}
                aria-label={`${copy.slideButtonPrefix} ${index + 1}`}
                onClick={() => setSlideIndex(index)}
                className="group flex items-center py-2 cursor-pointer"
              >
                <span
                  className={`block h-0.5 transition-all duration-300 ${
                    selected
                      ? 'w-8 bg-gold-soft'
                      : 'w-4 bg-alabaster/28 group-hover:bg-gold-soft/65'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {copy.meta.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-gold-accent/90 sm:mt-2.5 sm:gap-x-3 sm:text-xs">
            {copy.meta.map((item, idx) => (
              <Fragment key={item}>
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span className="tabular-nums">{item}</span>
              </Fragment>
            ))}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3 sm:mt-6">
          <button
            type="button"
            tabIndex={isActive ? 0 : -1}
            onClick={() => openPricingView()}
            className="btn-gold w-full px-5 py-2.5 text-xs sm:w-auto"
          >
            <span>{copy.ctaLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}