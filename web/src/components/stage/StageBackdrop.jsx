import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useTransform } from 'framer-motion';
import { progressToVideoTime } from '../../utils/stageLogic';

export function StageBackdrop({
  smoothProgress,
  isDesktopStage,
  prefersReducedMotion,
  videoUrl,
  posterUrl,
  activeBackdrop,
  backdropAlt,
  hasSubView,
  isContentHeavyView,
  onDurationChange,
  onVideoReadyChange,
}) {
  const videoRef = useRef(null);
  const durationRef = useRef(32);

  const [videoFailed, setVideoFailed] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);

  const backdropZoom = useTransform(smoothProgress, [0, 0.5, 1], [1.02, 1.06, 1.03]);

  const shouldUseVideo =
    isDesktopStage && !prefersReducedMotion && Boolean(videoUrl) && !videoFailed;

  useEffect(() => {
    onVideoReadyChange?.(shouldUseVideo && videoLoaded);
  }, [shouldUseVideo, videoLoaded, onVideoReadyChange]);

  useEffect(() => {
    if (!shouldUseVideo) return undefined;

    let rafId = 0;
    const tick = () => {
      const video = videoRef.current;
      if (video && video.readyState >= 1) {
        const dur =
          Number.isFinite(video.duration) && video.duration > 0
            ? video.duration
            : durationRef.current;
        const target = progressToVideoTime(smoothProgress.get(), dur);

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
  }, [shouldUseVideo, smoothProgress]);

  return (
    <>
      {shouldUseVideo ? (
        <motion.div
          style={{ scale: backdropZoom }}
          className="absolute inset-0 h-full w-full"
        >
          <video
            ref={videoRef}
            muted
            playsInline
            preload="auto"
            poster={posterUrl}
            onLoadedMetadata={(event) => {
              const video = event.currentTarget;
              video.pause();
              setVideoLoaded(true);
              if (Number.isFinite(video.duration) && video.duration > 0) {
                durationRef.current = video.duration;
                onDurationChange?.(video.duration);
              }
            }}
            onError={() => {
              setVideoFailed(true);
              setVideoLoaded(false);
            }}
            className="h-full w-full object-cover"
          >
            <source src={videoUrl} type="video/mp4" />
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
              className="absolute inset-0 h-full w-full object-cover"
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