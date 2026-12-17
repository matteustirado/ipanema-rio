import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useTransform } from 'framer-motion';
import {
  STAGE_ACTS,
  STAGE_VIDEO_DURATION_SEC,
} from '../../config/stageActs';
import {
  progressToVideoTime,
  resolveActVideoTime,
} from '../../utils/stageLogic';

export function StageBackdrop({
  smoothProgress,
  isDesktopStage,
  prefersReducedMotion,
  activeAct,
  videoUrl,
  mobileVideoUrl,
  activeBackdrop,
  backdropAlt,
  hasSubView,
  isContentHeavyView,
  onDurationChange,
  onVideoReadyChange,
}) {
  const videoRef = useRef(null);
  const durationRef = useRef(STAGE_VIDEO_DURATION_SEC);
  const hasPlayedInitialMobileRef = useRef(false);

  const [useDesktopFallbackOnMobile, setUseDesktopFallbackOnMobile] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [hasFirstFrame, setHasFirstFrame] = useState(false);

  const backdropZoom = useTransform(smoothProgress, [0, 0.5, 1], [1.02, 1.06, 1.03]);

  const activeVideoUrl = isDesktopStage
    ? videoUrl
    : useDesktopFallbackOnMobile
      ? videoUrl
      : mobileVideoUrl || videoUrl;

  const shouldUseVideo =
    !prefersReducedMotion && Boolean(activeVideoUrl) && !videoFailed;

  useEffect(() => {
    setVideoFailed(false);
    setVideoLoaded(false);
    setHasFirstFrame(false);
    hasPlayedInitialMobileRef.current = false;
  }, [activeVideoUrl]);

  useEffect(() => {
    if (isDesktopStage) {
      setUseDesktopFallbackOnMobile(false);
    }
  }, [isDesktopStage]);

  useEffect(() => {
    onVideoReadyChange?.(shouldUseVideo && videoLoaded);
  }, [shouldUseVideo, videoLoaded, onVideoReadyChange]);

  useEffect(() => {
    if (!shouldUseVideo || !isDesktopStage) return undefined;

    let rafId = 0;
    const tick = () => {
      const video = videoRef.current;
      if (video && video.readyState >= 1) {
        const dur =
          Number.isFinite(video.duration) && video.duration > 0
            ? video.duration
            : durationRef.current;
        const target = progressToVideoTime(smoothProgress.get(), dur, STAGE_ACTS);

        if (!video.seeking && Math.abs(video.currentTime - target) > 0.03) {
          try {
            video.currentTime = target;
          } catch {
            return;
          }
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [shouldUseVideo, isDesktopStage, smoothProgress]);

  useEffect(() => {
    if (!shouldUseVideo || isDesktopStage || !videoLoaded || !activeAct) {
      return undefined;
    }

    const video = videoRef.current;
    if (!video || video.readyState < 1) return undefined;

    const dur =
      Number.isFinite(video.duration) && video.duration > 0
        ? video.duration
        : durationRef.current;
    const targetSec = resolveActVideoTime(activeAct, dur, STAGE_ACTS);

    let rafId = 0;
    let cancelled = false;

    const stopAtTarget = () => {
      if (cancelled) return;
      if (video.currentTime >= targetSec - 0.04 || video.ended) {
        video.pause();
        video.playbackRate = 1;
        return;
      }
      rafId = window.requestAnimationFrame(stopAtTarget);
    };

    const startPlaybackToTarget = (rate) => {
      video.playbackRate = rate;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (!cancelled) {
              rafId = window.requestAnimationFrame(stopAtTarget);
            }
          })
          .catch(() => {
            if (cancelled) return;
            video.pause();
            video.playbackRate = 1;
            try {
              video.currentTime = targetSec;
            } catch {
              return;
            }
          });
      } else {
        rafId = window.requestAnimationFrame(stopAtTarget);
      }
    };

    if (!hasPlayedInitialMobileRef.current) {
      hasPlayedInitialMobileRef.current = true;
      if (activeAct.id === 'inicio') {
        try {
          video.currentTime = 0;
        } catch {
          return undefined;
        }
        startPlaybackToTarget(1);
      } else {
        try {
          video.currentTime = Math.max(0, targetSec - 2);
        } catch {
          return undefined;
        }
        startPlaybackToTarget(1.25);
      }
    } else {
      const current = video.currentTime;
      const diff = targetSec - current;

      if (Math.abs(diff) <= 0.15) {
        video.pause();
        video.playbackRate = 1;
      } else if (diff > 0) {
        if (diff > 7) {
          try {
            video.currentTime = Math.max(0, targetSec - 5);
          } catch {
            return undefined;
          }
        }
        startPlaybackToTarget(diff > 4 ? 1.85 : 1.35);
      } else {
        const rewindStart =
          activeAct.id === 'inicio' ? 0 : Math.max(0, targetSec - 2);
        try {
          video.currentTime = rewindStart;
        } catch {
          return undefined;
        }
        startPlaybackToTarget(1.25);
      }
    }

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      video.pause();
      video.playbackRate = 1;
    };
  }, [shouldUseVideo, isDesktopStage, videoLoaded, activeAct]);

  return (
    <>
      {shouldUseVideo ? (
        <motion.div
          style={isDesktopStage ? { scale: backdropZoom } : undefined}
          className="absolute inset-0 h-full w-full bg-emerald-canvas"
        >
          <video
            key={activeVideoUrl}
            ref={videoRef}
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            disableRemotePlayback
            onLoadedMetadata={(event) => {
              const video = event.currentTarget;
              video.pause();
              setVideoLoaded(true);

              const dur =
                Number.isFinite(video.duration) && video.duration > 0
                  ? video.duration
                  : durationRef.current;

              durationRef.current = dur;
              onDurationChange?.(dur);

              if (isDesktopStage) {
                const initialTarget = progressToVideoTime(
                  smoothProgress.get(),
                  dur,
                  STAGE_ACTS
                );
                try {
                  video.currentTime = Math.max(0.01, initialTarget);
                } catch {
                  return;
                }
              }

              if (video.readyState >= 2) {
                setHasFirstFrame(true);
              }
            }}
            onLoadedData={() => setHasFirstFrame(true)}
            onCanPlay={() => setHasFirstFrame(true)}
            onSeeked={() => setHasFirstFrame(true)}
            onError={() => {
              setHasFirstFrame(false);
              if (
                !isDesktopStage &&
                !useDesktopFallbackOnMobile &&
                mobileVideoUrl &&
                videoUrl &&
                mobileVideoUrl !== videoUrl
              ) {
                setUseDesktopFallbackOnMobile(true);
                setVideoLoaded(false);
                return;
              }
              setVideoFailed(true);
              setVideoLoaded(false);
            }}
            className={`h-full w-full object-cover object-center transition-opacity duration-300 ${
              hasFirstFrame ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <source src={activeVideoUrl} type="video/mp4" />
          </video>
        </motion.div>
      ) : (
        <motion.div
          style={
            isDesktopStage && !prefersReducedMotion
              ? { scale: backdropZoom }
              : undefined
          }
          className="absolute inset-0 h-full w-full"
        >
          <AnimatePresence mode="sync">
            <motion.img
              key={activeBackdrop}
              src={activeBackdrop}
              alt={backdropAlt}
              referrerPolicy="no-referrer"
              initial={{ opacity: 0 }}
              animate={{
                opacity: hasSubView ? 0.36 : isContentHeavyView ? 0.55 : 0.88,
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0.12 : 0.3,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          </AnimatePresence>
        </motion.div>
      )}

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-all duration-300 ${
          hasSubView
            ? 'bg-emerald-canvas/82 backdrop-blur-[6px]'
            : isContentHeavyView
              ? 'bg-emerald-canvas/68 backdrop-blur-[2px]'
              : 'bg-linear-to-b from-emerald-canvas/76 via-emerald-canvas/28 to-emerald-canvas/94'
        }`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(75% 65% at 20% 82%, rgba(5, 12, 9, 0.76) 0%, rgba(5, 12, 9, 0.25) 58%, transparent 100%)',
        }}
      />
    </>
  );
}
