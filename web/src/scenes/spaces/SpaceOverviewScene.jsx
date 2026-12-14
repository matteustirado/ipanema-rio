import { Fragment, useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { useSiteData } from '../../hooks/useSiteQueries';
import { useUiStore } from '../../store/useUiStore';
import { useCopy, useLocale } from '../../i18n/useTranslation';
import { SPACE_COPY } from './spaceCopy';
import { resolveSpaceOverview } from './spaceUtils';

export function SpaceOverviewScene({ act, isActive = true }) {
  const openSpaceDetail = useUiStore((state) => state.openSpaceDetail);
  const { locale } = useLocale();
  const copy = useCopy(SPACE_COPY);
  const { data: siteData } = useSiteData();

  const overview = useMemo(() => {
    const spaces = Array.isArray(siteData?.spaces) ? siteData.spaces : [];
    const matched = spaces.find((item) => item?.id === act?.id) ?? null;
    const fallbackSpace = copy.fallbackSpaces[act?.id] ?? null;

    return resolveSpaceOverview(
      matched,
      fallbackSpace,
      locale,
      copy.overviewDefaultCta
    );
  }, [siteData?.spaces, act?.id, copy, locale]);

  return (
    <div className="flex w-full flex-1 flex-col justify-end pt-20 pb-1 sm:pt-24 lg:h-full lg:pt-0 lg:pb-0">
      <div className="max-w-xl">
        {overview.eyebrow && (
          <p className="text-[10px] font-medium tracking-[0.2em] text-gold-soft uppercase sm:text-[11px] sm:tracking-[0.22em]">
            {overview.eyebrow}
          </p>
        )}

        <h2 className="mt-2.5 font-editorial text-balance text-3xl font-normal leading-[1.06] tracking-[-0.015em] text-alabaster-bright min-[390px]:text-4xl sm:mt-4 sm:text-5xl lg:text-[3.6rem]">
          {overview.title}
        </h2>

        <p className="mt-3 max-w-lg text-[14px] leading-relaxed text-[#D8D2C5]/92 sm:mt-4 sm:text-[16px]">
          {overview.description}
        </p>

        {overview.tags.length > 0 && (
          <div className="mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-gold-accent/90 sm:mt-5 sm:gap-x-3 sm:text-xs">
            {overview.tags.map((item, idx) => (
              <Fragment key={`${item}-${idx}`}>
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span className="tabular-nums">{item}</span>
              </Fragment>
            ))}
          </div>
        )}

        {act.roomId && (
          <div className="mt-5 flex flex-wrap items-center gap-3 sm:mt-7">
            <button
              type="button"
              tabIndex={isActive ? 0 : -1}
              onClick={() => openSpaceDetail(act.roomId)}
              className="button-glass w-full px-5 py-2.5 text-xs uppercase sm:w-auto"
            >
              <span>{overview.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 text-gold-soft" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}