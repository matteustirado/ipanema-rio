import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import {
  SPACE_IDS,
  SPACE_TO_ACT_ID,
  STAGE_ACTS,
  STAGE_LOCAL_MEDIA,
  STAGE_VIDEO_DURATION_SEC,
} from '../../config/stageActs';
import { progressToVideoTime, resolveActiveAct } from '../../utils/stageLogic';
import { useSiteData } from '../../hooks/useSiteQueries';
import { useUiStore } from '../../store/useUiStore';
import { pickLocalized, useCopy, useLocale } from '../../i18n/useTranslation';
import { HeroScene } from '../../scenes/hero/HeroScene';
import { LiveOccupancyCard } from '../../scenes/hero/LiveOccupancyCard';
import { LiveNowPlayingCard } from '../../scenes/hero/LiveNowPlayingCard';
import { SpaceOverviewScene } from '../../scenes/spaces/SpaceOverviewScene';
import { SpaceDetailScene } from '../../scenes/spaces/SpaceDetailScene';
import { NewsFeedScene } from '../../scenes/news/NewsFeedScene';
import { NewsArticleScene } from '../../scenes/news/NewsArticleScene';
import { ContactHubScene } from '../../scenes/contact/ContactHubScene';
import { LocationFooterScene } from '../../scenes/location/LocationFooterScene';
import { VoucherClaimScene } from '../../scenes/vouchers/VoucherClaimScene';
import { PricingScene } from '../../scenes/pricing/PricingScene';
import { AuthScene } from '../../scenes/auth/AuthScene';
import { AccountScene } from '../../scenes/account/AccountScene';
import { STAGE_COPY } from './stageCopy';
import { StageBackdrop } from './StageBackdrop';
import { StageBottomBar } from './StageBottomBar';

const MOBILE_SWIPE_THRESHOLD_PX = 48;
const MOBILE_WHEEL_THRESHOLD_PX = 24;
const MOBILE_NAV_COOLDOWN_MS = 420;

function findVerticalScrollableAncestor(target, boundaryEl) {
  let node = target instanceof Element ? target : null;

  while (node && node !== document.body) {
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    const isScrollableY =
      (overflowY === 'auto' || overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight + 4;

    if (isScrollableY) {
      return node;
    }

    if (node === boundaryEl) break;
    node = node.parentElement;
  }

  return null;
}

function findHorizontalScrollableAncestor(target, boundaryEl) {
  let node = target instanceof Element ? target : null;

  while (node && node !== document.body) {
    const style = window.getComputedStyle(node);
    const overflowX = style.overflowX;
    const isScrollableX =
      (overflowX === 'auto' || overflowX === 'scroll') &&
      node.scrollWidth > node.clientWidth + 4;

    if (isScrollableX) {
      return node;
    }

    if (node === boundaryEl) break;
    node = node.parentElement;
  }

  return null;
}

function ActBaseScene({ act, onOpenPost }) {
  if (act.id === 'inicio') {
    return <HeroScene act={act} isActive />;
  }

  switch (act.kind) {
    case 'news':
      return <NewsFeedScene act={act} isActive onOpenPost={onOpenPost} />;
    case 'contact':
      return <ContactHubScene act={act} isActive />;
    case 'location':
      return <LocationFooterScene act={act} isActive />;
    default:
      return <SpaceOverviewScene act={act} isActive />;
  }
}

export function ScrollVideoStage({
  stageRef,
  isDesktopStage,
  mobileActIndex,
  activePostSlug,
  onSelectChapter,
  onActiveActChange,
  onOpenPost,
  onClosePost,
}) {
  const { locale } = useLocale();
  const baseCopy = useCopy(STAGE_COPY);
  const { data: siteData } = useSiteData();

  const copy = useMemo(() => {
    const spaces = Array.isArray(siteData?.spaces) ? siteData.spaces : [];
    const dynamicChapterLabels = { ...baseCopy.chapterLabels };

    spaces.forEach((space) => {
      if (!space?.id || !SPACE_IDS.includes(space.id)) return;
      const dynamicName = pickLocalized(space.shortName, locale, '').trim();
      if (dynamicName) {
        dynamicChapterLabels[space.id] = dynamicName;
      }
    });

    return {
      ...baseCopy,
      chapterLabels: dynamicChapterLabels,
    };
  }, [baseCopy, siteData?.spaces, locale]);

  const voucherViewOpen = useUiStore((state) => state.voucherViewOpen);
  const closeVoucherView = useUiStore((state) => state.closeVoucherView);
  const pricingViewOpen = useUiStore((state) => state.pricingViewOpen);
  const closePricingView = useUiStore((state) => state.closePricingView);
  const authViewOpen = useUiStore((state) => state.authViewOpen);
  const closeAuthView = useUiStore((state) => state.closeAuthView);
  const accountViewOpen = useUiStore((state) => state.accountViewOpen);
  const closeAccountView = useUiStore((state) => state.closeAccountView);
  const expandedSpaceId = useUiStore((state) => state.expandedSpaceId);
  const closeSpaceDetail = useUiStore((state) => state.closeSpaceDetail);
  const closeStageSubViews = useUiStore((state) => state.closeStageSubViews);
  const mobileMenuOpen = useUiStore((state) => state.mobileMenuOpen);

  const stageContentRef = useRef(null);
  const autoTourRef = useRef(false);
  const autoTourRafRef = useRef(null);
  const durationRef = useRef(STAGE_VIDEO_DURATION_SEC);
  const hasSubViewRef = useRef(false);
  const touchGestureRef = useRef(null);
  const touchLockRef = useRef(null);
  const lastMobileNavRef = useRef(0);

  const [videoDuration, setVideoDuration] = useState(STAGE_VIDEO_DURATION_SEC);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [displayTime, setDisplayTime] = useState(0);
  const [desktopActId, setDesktopActId] = useState(STAGE_ACTS[0].id);
  const [isAutoTouring, setIsAutoTouring] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [mobileNavDirection, setMobileNavDirection] = useState(1);

  const hasBlockingSubView = Boolean(
    voucherViewOpen || pricingViewOpen || authViewOpen || accountViewOpen
  );
  const hasSubView = Boolean(
    hasBlockingSubView || expandedSpaceId || activePostSlug
  );
  hasSubViewRef.current = hasSubView;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (isDesktopStage) return undefined;

    const html = document.documentElement;
    const body = document.body;
    window.scrollTo(0, 0);
    html.classList.add('mobile-stage-lock');
    body.classList.add('mobile-stage-lock');

    return () => {
      html.classList.remove('mobile-stage-lock');
      body.classList.remove('mobile-stage-lock');
    };
  }, [isDesktopStage]);

  useEffect(() => {
    if (isDesktopStage) return undefined;
    const stageEl = stageRef.current;
    if (!stageEl) return undefined;

    const onTouchStart = (event) => {
      if (event.touches.length !== 1) {
        touchLockRef.current = null;
        return;
      }

      const targetEl = event.target instanceof Element ? event.target : null;
      if (targetEl?.closest('input, select')) {
        touchLockRef.current = null;
        return;
      }

      const touch = event.touches[0];
      touchLockRef.current = {
        startX: touch.clientX,
        startY: touch.clientY,
        lastY: touch.clientY,
        scrollYEl: findVerticalScrollableAncestor(event.target, stageEl),
        scrollXEl: findHorizontalScrollableAncestor(event.target, stageEl),
      };
    };

    const onTouchMove = (event) => {
      const lock = touchLockRef.current;
      if (!lock || event.touches.length !== 1) return;

      const touch = event.touches[0];
      const deltaX = touch.clientX - lock.startX;
      const deltaY = touch.clientY - lock.startY;
      const stepY = touch.clientY - lock.lastY;
      lock.lastY = touch.clientY;

      if (Math.abs(deltaX) < 4 && Math.abs(deltaY) < 4) return;

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        const scrollX = lock.scrollXEl;
        if (scrollX) {
          const canScrollRight =
            deltaX < 0 &&
            scrollX.scrollLeft + scrollX.clientWidth < scrollX.scrollWidth - 1;
          const canScrollLeft = deltaX > 0 && scrollX.scrollLeft > 1;
          if (canScrollRight || canScrollLeft) return;
        }
        if (event.cancelable) event.preventDefault();
        return;
      }

      const scrollY = lock.scrollYEl;
      if (!scrollY) {
        if (event.cancelable) event.preventDefault();
        return;
      }

      const atTop = scrollY.scrollTop <= 0;
      const atBottom =
        scrollY.scrollTop + scrollY.clientHeight >= scrollY.scrollHeight - 1;

      if ((atTop && stepY > 0) || (atBottom && stepY < 0)) {
        if (event.cancelable) event.preventDefault();
      }
    };

    const onTouchEnd = () => {
      touchLockRef.current = null;
    };

    stageEl.addEventListener('touchstart', onTouchStart, { passive: true });
    stageEl.addEventListener('touchmove', onTouchMove, { passive: false });
    stageEl.addEventListener('touchend', onTouchEnd, { passive: true });
    stageEl.addEventListener('touchcancel', onTouchEnd, { passive: true });

    return () => {
      stageEl.removeEventListener('touchstart', onTouchStart);
      stageEl.removeEventListener('touchmove', onTouchMove);
      stageEl.removeEventListener('touchend', onTouchEnd);
      stageEl.removeEventListener('touchcancel', onTouchEnd);
      touchLockRef.current = null;
    };
  }, [isDesktopStage, stageRef]);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 30,
    mass: 0.25,
    restDelta: 0.0005,
  });

  const scrollCueOpacity = useTransform(smoothProgress, [0, 0.05], [1, 0]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (!isDesktopStage || hasSubViewRef.current) return;

    const clamped = Math.max(0, Math.min(1, latest));
    const nextAct = resolveActiveAct(clamped, STAGE_ACTS);
    if (nextAct) {
      setDesktopActId((prev) => (prev === nextAct.id ? prev : nextAct.id));
    }

    const nextSec = progressToVideoTime(clamped, durationRef.current, STAGE_ACTS);
    setDisplayTime((prev) => (Math.abs(prev - nextSec) >= 0.25 ? nextSec : prev));
  });

  const activeAct = isDesktopStage
    ? STAGE_ACTS.find((item) => item.id === desktopActId) ?? STAGE_ACTS[0]
    : STAGE_ACTS[mobileActIndex] ?? STAGE_ACTS[0];

  const activeIndex = STAGE_ACTS.findIndex((item) => item.id === activeAct.id);

  useEffect(() => {
    onActiveActChange?.(activeAct);
  }, [activeAct, onActiveActChange]);

  const stopAutoTour = useCallback(() => {
    autoTourRef.current = false;
    setIsAutoTouring(false);
    if (autoTourRafRef.current !== null) {
      window.cancelAnimationFrame(autoTourRafRef.current);
      autoTourRafRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (hasSubView && autoTourRef.current) {
      stopAutoTour();
    }
  }, [hasSubView, stopAutoTour]);

  useEffect(() => {
    if (!isDesktopStage || !hasSubView) return undefined;

    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isDesktopStage, hasSubView]);

  useEffect(() => {
    if (!hasSubView || mobileMenuOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      if (authViewOpen) {
        closeAuthView();
        return;
      }
      if (accountViewOpen) {
        closeAccountView();
        return;
      }
      if (voucherViewOpen) {
        closeVoucherView();
        return;
      }
      if (pricingViewOpen) {
        closePricingView();
        return;
      }
      if (expandedSpaceId) {
        closeSpaceDetail();
        return;
      }
      if (activePostSlug) {
        onClosePost?.();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    hasSubView,
    mobileMenuOpen,
    authViewOpen,
    accountViewOpen,
    voucherViewOpen,
    pricingViewOpen,
    expandedSpaceId,
    activePostSlug,
    closeAuthView,
    closeAccountView,
    closeVoucherView,
    closePricingView,
    closeSpaceDetail,
    onClosePost,
  ]);

  const handleDurationChange = useCallback((duration) => {
    durationRef.current = duration;
    setVideoDuration(duration);
  }, []);

  const toggleAutoTour = useCallback(() => {
    if (!isDesktopStage || hasSubView) return;
    if (autoTourRef.current) {
      stopAutoTour();
      return;
    }

    const stage = stageRef.current;
    if (!stage) return;

    const maxScroll = Math.max(1, stage.offsetHeight - window.innerHeight);
    if (window.scrollY >= maxScroll - 30) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    autoTourRef.current = true;
    setIsAutoTouring(true);

    let lastTs = performance.now();
    const tourSeconds = Math.max(24, durationRef.current || STAGE_VIDEO_DURATION_SEC);
    const pixelsPerSecond = maxScroll / tourSeconds;

    const step = (now) => {
      if (!autoTourRef.current) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const nextY = window.scrollY + pixelsPerSecond * dt;
      if (nextY >= maxScroll) {
        window.scrollTo({ top: maxScroll, behavior: 'instant' });
        stopAutoTour();
        return;
      }

      window.scrollTo({ top: nextY, behavior: 'instant' });
      autoTourRafRef.current = window.requestAnimationFrame(step);
    };

    autoTourRafRef.current = window.requestAnimationFrame(step);
  }, [hasSubView, isDesktopStage, stageRef, stopAutoTour]);

  useEffect(() => {
    const cancelOnInput = () => {
      if (autoTourRef.current) stopAutoTour();
    };
    window.addEventListener('wheel', cancelOnInput, { passive: true });
    window.addEventListener('touchstart', cancelOnInput, { passive: true });
    return () => {
      stopAutoTour();
      window.removeEventListener('wheel', cancelOnInput);
      window.removeEventListener('touchstart', cancelOnInput);
    };
  }, [stopAutoTour]);

  const handleChapterPick = useCallback(
    (act, index) => {
      stopAutoTour();
      document.body.style.overflow = '';
      closeStageSubViews();
      if (isDesktopStage) {
        setDesktopActId(act.id);
      } else {
        setMobileNavDirection(index >= activeIndex ? 1 : -1);
      }
      onSelectChapter?.(act, index);
    },
    [activeIndex, closeStageSubViews, isDesktopStage, onSelectChapter, stopAutoTour]
  );

  const stepMobileChapter = useCallback(
    (delta) => {
      if (isDesktopStage || hasSubView || mobileMenuOpen) return;

      const now = Date.now();
      if (now - lastMobileNavRef.current < MOBILE_NAV_COOLDOWN_MS) return;

      const targetIndex = activeIndex + delta;
      if (targetIndex < 0 || targetIndex >= STAGE_ACTS.length) return;

      lastMobileNavRef.current = now;
      setMobileNavDirection(delta > 0 ? 1 : -1);
      handleChapterPick(STAGE_ACTS[targetIndex], targetIndex);
    },
    [activeIndex, handleChapterPick, hasSubView, isDesktopStage, mobileMenuOpen]
  );

  const handleMobileTouchStart = useCallback(
    (event) => {
      if (isDesktopStage || hasSubView || mobileMenuOpen) {
        touchGestureRef.current = null;
        return;
      }
      if (event.touches.length !== 1) {
        touchGestureRef.current = null;
        return;
      }

      const targetEl = event.target instanceof Element ? event.target : null;
      if (
        targetEl?.closest(
          'input, textarea, select, [data-no-stage-swipe="true"]'
        )
      ) {
        touchGestureRef.current = null;
        return;
      }

      const touch = event.touches[0];
      const scrollEl = findVerticalScrollableAncestor(
        event.target,
        stageContentRef.current
      );

      touchGestureRef.current = {
        startX: touch.clientX,
        startY: touch.clientY,
        scrollEl,
        atTopAtStart: !scrollEl || scrollEl.scrollTop <= 2,
        atBottomAtStart:
          !scrollEl ||
          scrollEl.scrollTop + scrollEl.clientHeight >= scrollEl.scrollHeight - 2,
      };
    },
    [hasSubView, isDesktopStage, mobileMenuOpen]
  );

  const handleMobileTouchEnd = useCallback(
    (event) => {
      const gesture = touchGestureRef.current;
      touchGestureRef.current = null;

      if (!gesture || isDesktopStage || hasSubView || mobileMenuOpen) return;
      const touch = event.changedTouches?.[0];
      if (!touch) return;

      const deltaX = touch.clientX - gesture.startX;
      const deltaY = touch.clientY - gesture.startY;

      if (Math.abs(deltaY) < MOBILE_SWIPE_THRESHOLD_PX) return;
      if (Math.abs(deltaY) <= Math.abs(deltaX) * 1.25) return;

      const { scrollEl, atTopAtStart, atBottomAtStart } = gesture;

      if (deltaY < 0) {
        const atBottomNow =
          !scrollEl ||
          scrollEl.scrollTop + scrollEl.clientHeight >= scrollEl.scrollHeight - 4;
        if (atBottomAtStart && atBottomNow) {
          stepMobileChapter(1);
        }
      } else {
        const atTopNow = !scrollEl || scrollEl.scrollTop <= 4;
        if (atTopAtStart && atTopNow) {
          stepMobileChapter(-1);
        }
      }
    },
    [hasSubView, isDesktopStage, mobileMenuOpen, stepMobileChapter]
  );

  const handleMobileTouchCancel = useCallback(() => {
    touchGestureRef.current = null;
  }, []);

  const handleMobileWheel = useCallback(
    (event) => {
      if (isDesktopStage || hasSubView || mobileMenuOpen) return;
      if (Math.abs(event.deltaY) < MOBILE_WHEEL_THRESHOLD_PX) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

      const targetEl = event.target instanceof Element ? event.target : null;
      if (targetEl?.closest('[data-no-stage-swipe="true"]')) return;

      const scrollEl = findVerticalScrollableAncestor(
        event.target,
        stageContentRef.current
      );

      if (event.deltaY > 0) {
        const atBottom =
          !scrollEl ||
          scrollEl.scrollTop + scrollEl.clientHeight >= scrollEl.scrollHeight - 4;
        if (atBottom) {
          stepMobileChapter(1);
        }
      } else {
        const atTop = !scrollEl || scrollEl.scrollTop <= 4;
        if (atTop) {
          stepMobileChapter(-1);
        }
      }
    },
    [hasSubView, isDesktopStage, mobileMenuOpen, stepMobileChapter]
  );

  const backdropActId = expandedSpaceId
    ? SPACE_TO_ACT_ID[expandedSpaceId] || activeAct.id
    : activePostSlug
      ? 'novidades'
      : activeAct.id;

  const cmsBackdrops = siteData?.media?.actBackdrops ?? {};
  const activeBackdrop =
    cmsBackdrops[backdropActId] ||
    STAGE_LOCAL_MEDIA.actBackdrops[backdropActId] ||
    siteData?.media?.posterUrl ||
    STAGE_LOCAL_MEDIA.posterUrl;

  const posterUrl = siteData?.media?.posterUrl || STAGE_LOCAL_MEDIA.posterUrl;

  const isContentHeavyView = hasSubView || activeAct.kind !== 'editorial';
  const usesInternalPanelScroll = hasSubView || activeAct.kind === 'contact';
  const mobileProgressRatio = (activeIndex + 1) / STAGE_ACTS.length;
  const showLiveOccupancy = activeAct.id === 'inicio' && !hasSubView;

  let activeViewKey = activeAct.id;
  let activeViewContent = (
    <ActBaseScene act={activeAct} onOpenPost={onOpenPost} />
  );

  if (authViewOpen) {
    activeViewKey = 'auth-view';
    activeViewContent = <AuthScene onClose={closeAuthView} />;
  } else if (accountViewOpen) {
    activeViewKey = 'account-view';
    activeViewContent = <AccountScene onClose={closeAccountView} />;
  } else if (voucherViewOpen) {
    activeViewKey = 'voucher-claim';
    activeViewContent = <VoucherClaimScene onClose={closeVoucherView} />;
  } else if (pricingViewOpen) {
    activeViewKey = 'pricing-view';
    activeViewContent = <PricingScene onClose={closePricingView} />;
  } else if (expandedSpaceId) {
    activeViewKey = `space-detail-${expandedSpaceId}`;
    activeViewContent = (
      <SpaceDetailScene roomId={expandedSpaceId} onClose={closeSpaceDetail} />
    );
  } else if (activePostSlug) {
    activeViewKey = `news-article-${activePostSlug}`;
    activeViewContent = (
      <NewsArticleScene
        slug={activePostSlug}
        onClose={onClosePost}
        onSelectPost={onOpenPost}
      />
    );
  }

  useEffect(() => {
    if (stageContentRef.current) {
      stageContentRef.current.scrollTop = 0;
    }
  }, [activeViewKey]);

  const enterOffsetY = isDesktopStage ? 10 : mobileNavDirection >= 0 ? 18 : -18;

  return (
    <section
      ref={stageRef}
      aria-label={copy.stageAria}
      onTouchStart={!isDesktopStage ? handleMobileTouchStart : undefined}
      onTouchEnd={!isDesktopStage ? handleMobileTouchEnd : undefined}
      onTouchCancel={!isDesktopStage ? handleMobileTouchCancel : undefined}
      onWheel={!isDesktopStage ? handleMobileWheel : undefined}
      className={
        isDesktopStage
          ? 'relative h-[680svh] w-full bg-emerald-canvas'
          : 'fixed inset-0 h-full w-full overflow-hidden overscroll-none bg-emerald-canvas'
      }
    >
      <div
        className={
          isDesktopStage
            ? 'fixed inset-0 z-10 h-svh w-full overflow-hidden bg-emerald-canvas'
            : 'relative z-10 h-full w-full overflow-hidden bg-emerald-canvas'
        }
      >
        <StageBackdrop
          smoothProgress={smoothProgress}
          isDesktopStage={isDesktopStage}
          prefersReducedMotion={prefersReducedMotion}
          activeAct={activeAct}
          videoUrl={STAGE_LOCAL_MEDIA.videoUrl}
          mobileVideoUrl={STAGE_LOCAL_MEDIA.mobileVideoUrl}
          posterUrl={posterUrl}
          activeBackdrop={activeBackdrop}
          backdropAlt={copy.backdropAlt}
          hasSubView={hasSubView}
          isContentHeavyView={isContentHeavyView}
          onDurationChange={handleDurationChange}
          onVideoReadyChange={setIsVideoReady}
        />

        <div className="pointer-events-none absolute left-0 top-[calc(4.5rem+env(safe-area-inset-top,0px))] z-25 sm:top-[calc(5.5rem+env(safe-area-inset-top,0px))] lg:top-[calc(6rem+env(safe-area-inset-top,0px))]">
          <AnimatePresence>
            {showLiveOccupancy && (
              <motion.div
                key="live-occupancy-dock"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -16 }}
                animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -12 }}
                transition={{
                  duration: prefersReducedMotion ? 0.12 : 0.28,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex flex-col items-start gap-2"
              >
                <LiveOccupancyCard />
                <LiveNowPlayingCard />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div
          className="relative z-20 mx-auto flex h-full w-full max-w-350 flex-col px-4 sm:px-6 lg:px-12"
          style={{
            paddingTop: 'calc(4.75rem + env(safe-area-inset-top, 0px))',
            paddingBottom: 'calc(4.75rem + env(safe-area-inset-bottom, 0px))',
          }}
        >
          <div
            ref={stageContentRef}
            className={`no-scrollbar flex-1 min-h-0 py-2 lg:py-4 ${
              usesInternalPanelScroll
                ? 'overflow-hidden'
                : 'overflow-y-auto overscroll-contain lg:overflow-visible'
            }`}
          >
            <motion.div
              key={activeViewKey}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: enterOffsetY }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0.12 : 0.22,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`flex w-full flex-col ${
                usesInternalPanelScroll ? 'h-full' : 'min-h-full lg:h-full'
              }`}
            >
              {activeViewContent}
            </motion.div>
          </div>
        </div>

        {isDesktopStage && !hasSubView && (
          <motion.div
            style={{ opacity: scrollCueOpacity }}
            aria-hidden="true"
            className="pointer-events-none absolute right-8 bottom-24 z-20 hidden flex-col items-center gap-2 lg:flex"
          >
            <span className="text-[10px] tracking-[0.26em] text-gold-soft/90 uppercase">
              {copy.scrollCue}
            </span>
            <motion.div
              animate={prefersReducedMotion ? undefined : { y: [0, 6, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ChevronDown className="h-4 w-4 text-gold-soft" />
            </motion.div>
          </motion.div>
        )}

        <StageBottomBar
          copy={copy}
          isDesktopStage={isDesktopStage}
          prefersReducedMotion={prefersReducedMotion}
          smoothProgress={smoothProgress}
          mobileProgressRatio={mobileProgressRatio}
          activeAct={activeAct}
          activeIndex={activeIndex}
          hasBlockingSubView={hasBlockingSubView}
          hasSubView={hasSubView}
          isVideoReady={isVideoReady}
          displayTime={displayTime}
          videoDuration={videoDuration}
          isAutoTouring={isAutoTouring}
          onSelectChapter={handleChapterPick}
          onToggleAutoTour={toggleAutoTour}
        />
      </div>
    </section>
  );
}
