import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { STAGE_ACTS } from '../../config/stageActs';
import { formatTimecode } from '../../utils/stageLogic';

export function StageBottomBar({
  copy,
  isDesktopStage,
  prefersReducedMotion,
  smoothProgress,
  mobileProgressRatio,
  activeAct,
  activeIndex,
  hasBlockingSubView,
  hasSubView,
  isVideoReady,
  displayTime,
  videoDuration,
  isAutoTouring,
  onSelectChapter,
  onToggleAutoTour,
}) {
  const chapterButtonRefs = useRef({});

  useEffect(() => {
    if (isDesktopStage) return;
    const btn = chapterButtonRefs.current[activeAct.id];
    if (btn && typeof btn.scrollIntoView === 'function') {
      btn.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeAct.id, isDesktopStage, prefersReducedMotion]);

  return (
    <div className="pb-safe absolute inset-x-0 bottom-0 z-30 border-t border-alabaster/10 bg-emerald-canvas/84 backdrop-blur-md">
      <div className="relative h-0.5 w-full bg-alabaster/12">
        {isDesktopStage ? (
          <motion.div
            style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
            className="h-full w-full bg-linear-to-r from-gold-muted via-gold-soft to-gold-accent"
          />
        ) : (
          <motion.div
            animate={{ scaleX: mobileProgressRatio }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: '0% 50%' }}
            className="h-full w-full bg-linear-to-r from-gold-muted via-gold-soft to-gold-accent"
          />
        )}
      </div>

      <div className="mx-auto flex max-w-350 items-center justify-between gap-2 px-4 py-1.5 sm:px-6 sm:py-2 lg:px-12">
        <div
          role="group"
          aria-label={copy.chaptersAria}
          className="no-scrollbar flex items-center gap-0.5 overflow-x-auto sm:gap-2 lg:gap-4"
        >
          {STAGE_ACTS.map((act, index) => {
            const isCurrent = !hasBlockingSubView && act.id === activeAct.id;
            const chapterLabel = copy.chapterLabels[act.id] || act.navLabel;

            return (
              <button
                key={act.id}
                ref={(el) => {
                  chapterButtonRefs.current[act.id] = el;
                }}
                type="button"
                aria-label={`${copy.goToPrefix} ${act.number}: ${chapterLabel}`}
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => onSelectChapter(act, index)}
                className={`flex min-h-11 min-w-9 shrink-0 items-center justify-center gap-1.5 px-2 text-xs transition-colors whitespace-nowrap cursor-pointer ${
                  isCurrent
                    ? 'text-alabaster-bright'
                    : 'text-stone hover:text-gold-soft'
                }`}
              >
                <span
                  className={`text-[11px] tracking-[0.14em] tabular-nums ${
                    isCurrent ? 'font-semibold text-gold-soft' : 'text-[#757066]'
                  }`}
                >
                  {act.number}
                </span>
                <span
                  className={
                    isCurrent ? 'inline text-[11px] sm:text-xs' : 'hidden xl:inline text-xs'
                  }
                >
                  {chapterLabel}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {isDesktopStage ? (
            <>
              {isVideoReady && (
                <span className="hidden text-[11px] tracking-[0.14em] text-limestone tabular-nums lg:inline">
                  {formatTimecode(displayTime)} / {formatTimecode(videoDuration)}
                </span>
              )}

              <button
                type="button"
                disabled={hasSubView}
                onClick={onToggleAutoTour}
                className={`inline-flex min-h-10 items-center gap-1.5 border px-3.5 text-[11px] font-medium tracking-[0.12em] uppercase transition-colors whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  isAutoTouring
                    ? 'border-gold-accent bg-gold-accent text-emerald-canvas'
                    : 'border-alabaster/18 bg-[#0A1612]/75 text-[#E6E0D3] hover:border-gold-accent'
                }`}
              >
                {isAutoTouring ? (
                  <>
                    <Pause className="h-3 w-3" />
                    <span>{copy.pause}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3" />
                    <span>{copy.autoTour}</span>
                  </>
                )}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={activeIndex <= 0}
                onClick={() => {
                  const prevIndex = Math.max(0, activeIndex - 1);
                  onSelectChapter(STAGE_ACTS[prevIndex], prevIndex);
                }}
                aria-label={copy.prevChapter}
                className="flex h-10 w-10 items-center justify-center border border-alabaster/18 bg-[#0A1612]/80 text-[#E6E0D3] transition-colors hover:border-gold-accent disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={activeIndex >= STAGE_ACTS.length - 1}
                onClick={() => {
                  const nextIndex = Math.min(STAGE_ACTS.length - 1, activeIndex + 1);
                  onSelectChapter(STAGE_ACTS[nextIndex], nextIndex);
                }}
                aria-label={copy.nextChapter}
                className="flex h-10 w-10 items-center justify-center border border-alabaster/18 bg-[#0A1612]/80 text-[#E6E0D3] transition-colors hover:border-gold-accent disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}