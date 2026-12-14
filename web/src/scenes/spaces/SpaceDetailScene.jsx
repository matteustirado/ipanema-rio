import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react';
import { useSiteData } from '../../hooks/useSiteQueries';
import { useUiStore } from '../../store/useUiStore';
import { useCopy, useLocale } from '../../i18n/useTranslation';
import { SPACE_COPY } from './spaceCopy';
import { normalizeSpacesList } from './spaceUtils';
import { SpaceTourPanel } from './SpaceTourPanel';
import { DrinkMenuPanel } from './DrinkMenuPanel';

export function SpaceDetailScene({ roomId, onClose }) {
  const openSpaceDetail = useUiStore((state) => state.openSpaceDetail);
  const closeSpaceDetail = useUiStore((state) => state.closeSpaceDetail);
  const openVoucherView = useUiStore((state) => state.openVoucherView);

  const { locale } = useLocale();
  const copy = useCopy(SPACE_COPY);

  const { data, isLoading, isError, refetch } = useSiteData();

  const spaces = useMemo(
    () => normalizeSpacesList(data?.spaces, locale, copy, data?.media?.posterUrl),
    [data?.spaces, data?.media?.posterUrl, locale, copy]
  );

  const activeSpace = spaces.find((item) => item.id === roomId) ?? spaces[0] ?? null;

  const handleClose = () => {
    if (onClose) {
      onClose();
      return;
    }
    closeSpaceDetail();
  };

  if (isLoading && spaces.length === 0) {
    return (
      <div className="flex h-full w-full flex-col justify-center gap-6">
        <div className="h-9 w-52 animate-pulse bg-emerald-elevated/60" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="aspect-16/10 animate-pulse bg-emerald-elevated/55 lg:col-span-7" />
          <div className="space-y-4 lg:col-span-5">
            <div className="h-8 w-2/3 animate-pulse bg-emerald-elevated/60" />
            <div className="h-24 w-full animate-pulse bg-emerald-elevated/40" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !activeSpace) {
    return (
      <div className="flex h-full w-full flex-col justify-between gap-4 py-0.5 lg:justify-center lg:gap-6">
        <header className="flex shrink-0 items-center border-b border-alabaster/12 pb-2.5 lg:pb-4">
          <button
            type="button"
            onClick={handleClose}
            aria-label={copy.backAria}
            className="inline-flex h-9 items-center gap-1.5 text-xs font-medium tracking-[0.14em] text-gold-soft uppercase hover:text-alabaster-bright cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{copy.backLabel}</span>
          </button>
        </header>

        <div className="flex flex-1 flex-col items-center justify-center border border-alabaster/14 bg-[#07120E]/68 px-6 py-10 text-center">
          <AlertCircle className="h-7 w-7 text-danger-soft" aria-hidden="true" />
          <p className="mt-3 font-editorial text-2xl text-alabaster-bright">
            {copy.errorTitle}
          </p>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#A7A092]">
            {copy.errorDescription}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="button-glass mt-5 h-10 min-h-0 gap-2 px-4 py-0 text-xs uppercase"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.retryLabel}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col justify-between gap-3 py-0.5 lg:justify-center lg:gap-6 lg:py-0">
      <header className="flex shrink-0 items-center gap-2 border-b border-alabaster/12 pb-2.5 sm:gap-4 lg:justify-between lg:pb-4">
        <button
          type="button"
          onClick={handleClose}
          aria-label={copy.backAria}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-alabaster/16 bg-[#07120E]/65 text-gold-soft transition-colors hover:border-gold-accent hover:text-alabaster-bright sm:h-9 sm:w-auto sm:gap-1.5 sm:border-0 sm:bg-transparent sm:pr-2 sm:text-xs sm:font-medium sm:tracking-[0.14em] sm:uppercase cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">{copy.backLabel}</span>
        </button>

        <div
          role="tablist"
          aria-label={copy.roomTabsAria}
          className="grid flex-1 auto-cols-fr grid-flow-col items-stretch gap-1 sm:gap-2 lg:w-120 lg:flex-none"
        >
          {spaces.map((space) => {
            const isSelected = space.id === activeSpace.id;

            return (
              <button
                key={space.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => openSpaceDetail(space.id)}
                className={`relative flex min-h-9 w-full min-w-0 items-center justify-center px-1 text-center text-[10.5px] tracking-[0.08em] uppercase transition-colors sm:px-2.5 sm:text-[11px] sm:tracking-widest cursor-pointer ${
                  isSelected
                    ? 'font-medium text-alabaster-bright'
                    : 'text-stone hover:text-gold-soft'
                }`}
              >
                <span className="truncate sm:hidden">{space.mobileShortName}</span>
                <span className="hidden truncate sm:inline">{space.shortName}</span>
                {isSelected && (
                  <motion.span
                    layoutId="space-detail-room-tab"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gold-soft"
                  />
                )}
              </button>
            );
          })}
        </div>
      </header>

      {activeSpace.kind === 'drinks' ? (
        <DrinkMenuPanel
          space={activeSpace}
          copy={copy}
          onOpenVoucher={() => openVoucherView()}
        />
      ) : (
        <SpaceTourPanel
          space={activeSpace}
          copy={copy}
          onOpenVoucher={() => openVoucherView()}
        />
      )}
    </div>
  );
}