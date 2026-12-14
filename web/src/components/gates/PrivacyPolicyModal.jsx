import { useEffect, useMemo } from 'react';
import { X } from 'lucide-react';
import { useSiteData } from '../../hooks/useSiteQueries';
import { pickLocalized, useCopy, useLocale } from '../../i18n/useTranslation';
import { AGE_GATE_COPY } from './ageGateCopy';

function formatPolicyDate(isoDate, locale) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';

  const localeTag =
    locale === 'en' ? 'en-US' : locale === 'es' ? 'es-ES' : 'pt-BR';

  return new Intl.DateTimeFormat(localeTag, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function PrivacyPolicyModal({ onClose }) {
  const { locale } = useLocale();
  const fallback = useCopy(AGE_GATE_COPY).privacyModal;
  const { data: siteData } = useSiteData();

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopImmediatePropagation();
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const policy = useMemo(() => {
    const cms = siteData?.legal?.privacyPolicy;
    if (!cms || typeof cms !== 'object') {
      return {
        title: fallback.title,
        intro: fallback.intro,
        sections: fallback.sections,
        footerNote: fallback.footerNote,
        updatedLabel: '',
      };
    }

    const cmsSections = Array.isArray(cms.sections)
      ? cms.sections
          .map((section, idx) => ({
            id: section.id || `cms-sec-${idx}`,
            heading: pickLocalized(section.heading, locale, ''),
            body: pickLocalized(section.body, locale, ''),
            bullets: Array.isArray(section.bullets)
              ? section.bullets
                  .map((bullet) => pickLocalized(bullet, locale, ''))
                  .filter(Boolean)
              : [],
          }))
          .filter((section) => section.heading || section.body || section.bullets.length > 0)
      : [];

    return {
      title: pickLocalized(cms.title, locale, fallback.title),
      intro: pickLocalized(cms.intro, locale, fallback.intro),
      sections: cmsSections.length > 0 ? cmsSections : fallback.sections,
      footerNote: pickLocalized(cms.footerNote, locale, fallback.footerNote),
      updatedLabel: formatPolicyDate(cms.updatedAt, locale),
    };
  }, [siteData?.legal?.privacyPolicy, locale, fallback]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-policy-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-110 flex items-center justify-center bg-[#030806]/84 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="panel-glass flex max-h-[82dvh] w-full max-w-xl flex-col overflow-hidden shadow-2xl"
      >
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-alabaster/10 bg-[#07120E]/92 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2
              id="privacy-policy-modal-title"
              className="font-editorial text-xl leading-tight text-alabaster-bright sm:text-2xl"
            >
              {policy.title}
            </h2>
            {policy.updatedLabel && (
              <p className="mt-0.5 text-[10.5px] text-stone tabular-nums">
                {fallback.updatedPrefix} {policy.updatedLabel}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={fallback.closeAria}
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-alabaster/16 bg-[#0A1712] text-[#C8C1B4] transition-colors hover:border-gold-accent hover:text-gold-soft cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4 text-xs leading-relaxed text-[#C8C1B4] sm:px-6 sm:py-5 sm:text-[13px]">
          {policy.intro && <p className="text-[#E7E1D6]">{policy.intro}</p>}

          {policy.sections.map((section) => (
            <section key={section.id} className="space-y-1.5">
              {section.heading && (
                <h3 className="text-[11px] font-medium tracking-[0.14em] text-gold-soft uppercase">
                  {section.heading}
                </h3>
              )}
              {section.body && <p>{section.body}</p>}
              {Array.isArray(section.bullets) && section.bullets.length > 0 && (
                <ul className="list-disc space-y-1 pl-5 text-limestone">
                  {section.bullets.map((bullet, idx) => (
                    <li key={`${section.id}-b-${idx}`}>{bullet}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {policy.footerNote && (
            <p className="border-t border-alabaster/10 pt-3.5 text-[11.5px] text-[#9C9689]">
              {policy.footerNote}
            </p>
          )}
        </div>

        <div className="flex shrink-0 justify-end border-t border-alabaster/10 bg-[#07120E]/92 px-5 py-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="button-glass h-9 min-h-0 px-4 py-0 text-[11px] uppercase"
          >
            {fallback.closeLabel}
          </button>
        </div>
      </div>
    </div>
  );
}