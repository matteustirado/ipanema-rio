import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { STAGE_ACTS } from '../config/stageActs';
import { findActByNavTarget, resolveActiveAct } from '../utils/stageLogic';
import { useUiStore } from '../store/useUiStore';
import { ScrollVideoStage } from '../components/stage/ScrollVideoStage';

const NEWS_ACT_INDEX = STAGE_ACTS.findIndex((act) => act.id === 'novidades');

export function HomePage({ navRequest, onSectionChange }) {
  const stageRef = useRef(null);
  const hasSyncedInitialRouteRef = useRef(false);
  const lastNavRequestRef = useRef(null);

  const location = useLocation();
  const navigate = useNavigate();
  const { slug } = useParams();

  const closeStageSubViews = useUiStore((state) => state.closeStageSubViews);

  const [isDesktopStage, setIsDesktopStage] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  const [mobileActIndex, setMobileActIndex] = useState(() =>
    location.pathname.startsWith('/novidades') && NEWS_ACT_INDEX >= 0
      ? NEWS_ACT_INDEX
      : 0
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktopStage(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const jumpToProgress = useCallback(
    (progress) => {
      if (!isDesktopStage) {
        const targetAct = resolveActiveAct(progress, STAGE_ACTS);
        const idx = STAGE_ACTS.findIndex((item) => item.id === targetAct?.id);
        if (idx >= 0) setMobileActIndex(idx);
        return;
      }

      const stage = stageRef.current;
      if (!stage) return;
      const maxScroll = Math.max(0, stage.offsetHeight - window.innerHeight);
      const targetY = Math.round(maxScroll * Math.max(0, Math.min(1, progress)));
      document.body.style.overflow = '';
      window.scrollTo({ top: targetY, behavior: 'instant' });
    },
    [isDesktopStage]
  );

  const handleSelectChapter = useCallback(
    (act, index) => {
      closeStageSubViews();

      if (act.id === 'novidades') {
        if (location.pathname !== '/novidades') {
          navigate('/novidades', { replace: true });
        }
      } else if (location.pathname !== '/') {
        navigate('/', { replace: true });
      }

      if (!isDesktopStage) {
        setMobileActIndex(index);
        return;
      }

      jumpToProgress(act.jumpProgress);
    },
    [closeStageSubViews, isDesktopStage, jumpToProgress, location.pathname, navigate]
  );

  useEffect(() => {
    if (hasSyncedInitialRouteRef.current) return;
    hasSyncedInitialRouteRef.current = true;

    if (!location.pathname.startsWith('/novidades')) return;
    const newsAct = STAGE_ACTS[NEWS_ACT_INDEX];
    if (!newsAct) return;

    const timer = window.setTimeout(() => {
      jumpToProgress(newsAct.jumpProgress);
    }, 40);

    return () => window.clearTimeout(timer);
  }, [jumpToProgress, location.pathname]);

  useEffect(() => {
    if (!navRequest?.target || navRequest === lastNavRequestRef.current) return;
    lastNavRequestRef.current = navRequest;

    const targetAct =
      STAGE_ACTS.find((act) => act.id === navRequest.target) ??
      findActByNavTarget(navRequest.target, STAGE_ACTS);
    if (!targetAct) return;

    const targetIndex = STAGE_ACTS.findIndex((item) => item.id === targetAct.id);
    if (targetIndex < 0) return;

    handleSelectChapter(targetAct, targetIndex);
  }, [navRequest, handleSelectChapter]);

  const handleActiveActChange = useCallback(
    (act) => {
      if (act?.navTab) {
        onSectionChange?.(act.navTab);
      }
    },
    [onSectionChange]
  );

  const handleOpenPost = useCallback(
    (postSlug) => {
      navigate(`/novidades/${encodeURIComponent(postSlug)}`);
    },
    [navigate]
  );

  const handleClosePost = useCallback(() => {
    navigate('/novidades', { replace: true });
  }, [navigate]);

  return (
    <ScrollVideoStage
      stageRef={stageRef}
      isDesktopStage={isDesktopStage}
      mobileActIndex={mobileActIndex}
      activePostSlug={slug ?? null}
      onSelectChapter={handleSelectChapter}
      onActiveActChange={handleActiveActChange}
      onOpenPost={handleOpenPost}
      onClosePost={handleClosePost}
    />
  );
}