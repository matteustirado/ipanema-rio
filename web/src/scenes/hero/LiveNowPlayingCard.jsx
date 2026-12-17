import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useNowPlaying } from '../../hooks/useSiteQueries';
import { useI18n } from '../../i18n/translations';

export function LiveNowPlayingCard() {
  const { data: nowPlaying } = useNowPlaying();
  const { dict } = useI18n();
  const prefersReducedMotion = useReducedMotion();

  if (
    !nowPlaying ||
    !nowPlaying.visible ||
    !nowPlaying.isPlaying ||
    !nowPlaying.track
  ) {
    return null;
  }

  const { track } = nowPlaying;
  const copy = dict.nowPlaying ?? { eyebrow: 'Tocando agora' };
  const trackKey = `${track.artist}-${track.title}`;

  return (
    <motion.aside
      aria-live="polite"
      animate={prefersReducedMotion ? undefined : { y: [0, -3, 0] }}
      transition={
        prefersReducedMotion
          ? undefined
          : { duration: 6.2, repeat: Infinity, ease: 'easeInOut' }
      }
      className="relative inline-flex max-w-[min(22rem,calc(100vw-1.5rem))] items-center gap-3 py-2.5 pl-4 pr-10 sm:py-3 sm:pl-6 sm:pr-14 lg:pl-8"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-r from-emerald-canvas/84 via-[#07140F]/56 to-transparent backdrop-blur-md"
        style={{
          maskImage: 'linear-gradient(to right, #000 68%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, #000 68%, transparent 100%)',
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-2 left-0 w-0.5 bg-linear-to-b from-transparent via-gold-soft/85 to-transparent"
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={trackKey}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: 0.25 }}
          className="relative z-10 flex min-w-0 items-center gap-3"
        >
          {track.thumbnailUrl ? (
            <img
              src={track.thumbnailUrl}
              alt={`${track.artist} — ${track.title}`}
              className="h-10 w-10 shrink-0 rounded-lg border border-gold-soft/30 object-cover shadow-md sm:h-11 sm:w-11"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gold-soft/30 bg-[#07140F]/70 text-gold-soft sm:h-11 sm:w-11">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-2.5 items-end gap-0.5" aria-hidden="true">
                {[0, 0.2, 0.4].map((delay, idx) => (
                  <motion.span
                    key={idx}
                    className="w-0.5 rounded-full bg-gold-soft"
                    animate={
                      prefersReducedMotion
                        ? { height: '60%' }
                        : { height: ['30%', '100%', '40%'] }
                    }
                    transition={
                      prefersReducedMotion
                        ? undefined
                        : {
                            duration: 0.9,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay,
                          }
                    }
                  />
                ))}
              </span>
              <span className="text-[9.5px] font-medium tracking-[0.26em] text-gold-soft/90 uppercase">
                {copy.eyebrow}
              </span>
            </div>

            <p className="mt-1 truncate text-[13px] font-medium leading-tight tracking-tight text-alabaster-bright sm:text-sm">
              {track.title}
            </p>
            <p className="mt-0.5 truncate text-[11px] tracking-[0.02em] text-[#A7A092]/90">
              {track.artist}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
    </motion.aside>
  );
}
