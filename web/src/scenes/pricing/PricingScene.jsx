import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Clock,
  RefreshCw,
  Ticket,
  X,
} from 'lucide-react';
import { useSiteData } from '../../hooks/useSiteQueries';
import { useRioClock } from '../../hooks/useRioClock';
import { useUiStore } from '../../store/useUiStore';
import { useCopy } from '../../i18n/useTranslation';
import { PRICING_COPY } from './pricingCopy';
import { PricingSlotItem } from './PricingSlotItem';
import {
  getPriceRangeLabel,
  normalizePricingGroups,
  orderPricingGroups,
  resolveCurrentPricingState,
} from './pricingUtils';

export function PricingScene({ onClose }) {
  const { data, isLoading, isError, refetch } = useSiteData();
  const rioClock = useRioClock();
  const openVoucherView = useUiStore((state) => state.openVoucherView);
  const closeStageSubViews = useUiStore((state) => state.closeStageSubViews);
  const copy = useCopy(PRICING_COPY);
  const prefersReducedMotion = useReducedMotion();

  const groups = useMemo(
    () => normalizePricingGroups(data?.pricing?.groups),
    [data?.pricing?.groups]
  );

  const holidays = useMemo(
    () => (Array.isArray(data?.pricing?.holidays) ? data.pricing.holidays : []),
    [data?.pricing?.holidays]
  );

  const activeState = useMemo(
    () => resolveCurrentPricingState(rioClock, holidays),
    [rioClock, holidays]
  );

  const { mobileGroups, desktopGroups } = useMemo(
    () => orderPricingGroups(groups, activeState.groupId),
    [groups, activeState.groupId]
  );

  const userPickedRef = useRef(false);
  const [expandedGroupId, setExpandedGroupId] = useState(
    () => activeState.groupId
  );

  useEffect(() => {
    if (!userPickedRef.current) {
      setExpandedGroupId(activeState.groupId);
    }
  }, [activeState.groupId]);

  const handleSelectAccordion = (groupId) => {
    userPickedRef.current = true;
    setExpandedGroupId(groupId);
  };

  const handleOpenVoucher = () => {
    closeStageSubViews();
    openVoucherView();
  };

  const showSkeleton = isLoading && groups.length === 0;
  const showErrorState = !isLoading && (isError || groups.length === 0);

  return (
    <div className="flex h-full w-full flex-col justify-between gap-2.5 py-0.5 lg:justify-center lg:gap-8 lg:py-0">
      <header className="flex shrink-0 items-end justify-between gap-3 border-b border-alabaster/12 pb-2.5 lg:pb-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <p className="text-[10px] font-medium tracking-[0.2em] text-gold-soft uppercase sm:text-[11px]">
              {copy.eyebrow}
            </p>
            <span
              aria-hidden="true"
              className="hidden h-1 w-1 rounded-full bg-gold-accent/60 sm:inline-block"
            />
            <span className="hidden items-center gap-1.5 text-[11px] text-[#A7A092] tabular-nums sm:inline-flex">
              <Clock className="h-3 w-3 text-gold-accent" aria-hidden="true" />
              <span>
                {copy.nowPrefix} · {activeState.clock}
              </span>
            </span>
          </div>

          <h2 className="mt-1 truncate font-editorial text-2xl font-normal leading-tight text-alabaster-bright min-[390px]:text-[1.65rem] sm:text-3xl lg:mt-2 lg:text-[2.75rem]">
            {copy.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={copy.closeAria}
          className="button-glass h-9 min-h-0 shrink-0 gap-1.5 px-2.5 py-0 text-[10px] uppercase sm:h-10 sm:px-3.5 sm:text-[11px]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden min-[390px]:inline">{copy.closeLabel}</span>
        </button>
      </header>

      {showSkeleton ? (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-3 lg:gap-6 xl:gap-8">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="min-h-32 animate-pulse border border-alabaster/12 bg-[#0A1914]/55 lg:min-h-64"
            />
          ))}
        </div>
      ) : showErrorState ? (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center border border-alabaster/14 bg-[#07120E]/68 px-6 py-10 text-center">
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
      ) : (
        <>
          <div
            role="region"
            aria-label={copy.accordionAria}
            className="flex min-h-0 flex-1 flex-col justify-center gap-2.5 lg:hidden"
          >
            {mobileGroups.map((group) => {
              const isCurrentGroup = group.id === activeState.groupId;
              const isExpanded = expandedGroupId === group.id;
              const groupCopy = copy.groups[group.id];
              const rangeLabel = getPriceRangeLabel(group.slots);

              return (
                <div
                  key={group.id}
                  className={`flex flex-col overflow-hidden border backdrop-blur-md transition-colors ${
                    isExpanded ? 'flex-1 max-h-74' : 'shrink-0'
                  } ${
                    isCurrentGroup
                      ? 'border-gold-accent/55 border-t-2 border-t-gold-soft bg-[#0A1914]/84'
                      : isExpanded
                        ? 'border-gold-accent/35 bg-[#081510]/78'
                        : 'border-alabaster/14 bg-[#07120E]/62'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={`pricing-panel-${group.id}`}
                    onClick={() => handleSelectAccordion(group.id)}
                    className="flex shrink-0 w-full items-center justify-between gap-2 px-3.5 py-3 text-left cursor-pointer"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      {isCurrentGroup && (
                        <span
                          className="relative flex h-2 w-2 shrink-0"
                          aria-hidden="true"
                        >
                          {!prefersReducedMotion && (
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-soft/75" />
                          )}
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-gold-soft" />
                        </span>
                      )}

                      <span
                        className={`truncate font-editorial text-lg leading-tight min-[390px]:text-xl ${
                          isExpanded || isCurrentGroup
                            ? 'text-alabaster-bright'
                            : 'text-[#C8C1B4]'
                        }`}
                      >
                        {groupCopy.title}
                      </span>

                      {isCurrentGroup && (
                        <span className="shrink-0 border border-gold-accent/40 bg-gold-accent/12 px-1.5 py-0.5 text-[8.5px] font-medium tracking-[0.14em] text-gold-soft uppercase">
                          {copy.currentGroupBadge}
                        </span>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {!isExpanded && rangeLabel && (
                        <span className="text-[11px] text-[#A7A092] tabular-nums">
                          {rangeLabel}
                        </span>
                      )}
                      <ChevronDown
                        className={`h-4 w-4 text-gold-accent transition-transform duration-200 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        id={`pricing-panel-${group.id}`}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { height: 0, opacity: 0 }
                        }
                        animate={
                          prefersReducedMotion
                            ? { opacity: 1 }
                            : { height: '100%', opacity: 1 }
                        }
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { height: 0, opacity: 0 }
                        }
                        transition={{
                          duration: prefersReducedMotion ? 0.12 : 0.22,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="flex min-h-0 flex-1 flex-col overflow-hidden"
                      >
                        <div className="flex flex-1 flex-col justify-between gap-2.5 border-t border-alabaster/10 px-3.5 pt-2.5 pb-3.5">
                          <p className="text-[11.5px] leading-snug text-[#A7A092]">
                            {groupCopy.subtitle}
                          </p>

                          <div className="flex flex-1 flex-col justify-center gap-2">
                            {group.slots.map((slot) => (
                              <PricingSlotItem
                                key={slot.id}
                                slot={slot}
                                slotCopy={copy.slots[slot.id]}
                                isCurrentSlot={
                                  isCurrentGroup && slot.id === activeState.slotId
                                }
                                currentSlotBadge={copy.currentSlotBadge}
                                compact
                              />
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="hidden lg:grid lg:grid-cols-3 lg:items-stretch lg:gap-6 xl:gap-8">
            {desktopGroups.map((group) => {
              const isCurrentGroup = group.id === activeState.groupId;
              const groupCopy = copy.groups[group.id];

              return (
                <section
                  key={group.id}
                  aria-label={groupCopy.title}
                  className={`flex flex-col justify-between border p-6 backdrop-blur-md transition-colors xl:p-7 ${
                    isCurrentGroup
                      ? 'border-gold-accent/55 border-t-2 border-t-gold-soft bg-[#0A1914]/82'
                      : 'border-alabaster/14 bg-[#07120E]/64'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-editorial text-2xl font-normal leading-tight text-alabaster-bright xl:text-[1.75rem]">
                        {groupCopy.title}
                      </h3>

                      {isCurrentGroup && (
                        <span className="inline-flex shrink-0 items-center gap-1.5 border border-gold-accent/40 bg-gold-accent/12 px-2 py-0.5 text-[9.5px] font-medium tracking-[0.15em] text-gold-soft uppercase">
                          <span
                            className="relative flex h-1.5 w-1.5"
                            aria-hidden="true"
                          >
                            {!prefersReducedMotion && (
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-soft/75" />
                            )}
                            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-gold-soft" />
                          </span>
                          <span>{copy.currentGroupBadge}</span>
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[#9C9689]">
                      {groupCopy.subtitle}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-col gap-3">
                    {group.slots.map((slot) => (
                      <PricingSlotItem
                        key={slot.id}
                        slot={slot}
                        slotCopy={copy.slots[slot.id]}
                        isCurrentSlot={
                          isCurrentGroup && slot.id === activeState.slotId
                        }
                        currentSlotBadge={copy.currentSlotBadge}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </>
      )}

      <footer className="shrink-0 space-y-2.5 border-t border-alabaster/12 pt-2.5 lg:grid lg:grid-cols-12 lg:items-end lg:gap-8 lg:space-y-0 lg:pt-6">
        <div className="space-y-1.5 lg:hidden">
          <p className="flex items-start gap-1.5 text-[11px] leading-snug text-[#D7D1C5]">
            <Check
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-soft"
              aria-hidden="true"
            />
            <span>{copy.mobileIncludedSummary}</span>
          </p>
          <p className="text-[10px] leading-snug text-stone">
            {copy.mobileNoteSummary}
          </p>
        </div>

        <div className="hidden lg:col-span-5 lg:block">
          <p className="text-[10px] font-medium tracking-[0.2em] text-gold-soft uppercase">
            {copy.includedHeading}
          </p>
          <ul className="mt-3 space-y-2">
            {copy.includedItems.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-xs leading-relaxed text-[#D7D1C5]"
              >
                <Check
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-accent"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="hidden lg:col-span-4 lg:block">
          <p className="text-[10px] font-medium tracking-[0.2em] text-stone uppercase">
            {copy.notesHeading}
          </p>
          <ul className="mt-3 space-y-1.5">
            {copy.notes.map((note) => (
              <li
                key={note}
                className="text-[11px] leading-relaxed text-[#9C9689]"
              >
                {note}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3 lg:flex lg:justify-end">
          <button
            type="button"
            onClick={handleOpenVoucher}
            className="btn-gold h-10 min-h-0 w-full justify-center px-5 py-0 text-xs lg:h-11 lg:w-auto"
          >
            <Ticket className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{copy.ctaVoucher}</span>
          </button>
        </div>
      </footer>
    </div>
  );
}