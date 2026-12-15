import { motion, useReducedMotion } from 'framer-motion';
import { useOccupancy } from '../../hooks/useSiteQueries';
import { useI18n } from '../../i18n/translations';
import { formatIsoToRioTime } from '../../utils/rioTime';

const DEFAULT_MIN_VISIBLE_OCCUPANCY = 10;

export function LiveOccupancyCard() {
  const { data: occupancy } = useOccupancy();
  const { dict } = useI18n();
  const prefersReducedMotion = useReducedMotion();

  if (
    !occupancy ||
    occupancy.visible === false ||
    !Number.isFinite(occupancy.count)
  ) {
    return null;
  }

  const count = Math.floor(occupancy.count);
  const minThreshold = Number.isFinite(occupancy.minThreshold)
    ? Math.max(0, Math.floor(occupancy.minThreshold))
    : DEFAULT_MIN_VISIBLE_OCCUPANCY;
  const forceShow = Boolean(occupancy.forceShow);

  if (!forceShow && count < minThreshold) {
    return null;
  }

  const copy = dict.occupancy;
  const formattedTime = formatIsoToRioTime(occupancy.updatedAt) || '--:--';
  const label = count === 1 ? copy.singular : copy.plural;

  return (
    <motion.aside
      aria-live="polite"
      animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
      transition={
        prefersReducedMotion
          ? undefined
          : { duration: 5.6, repeat: Infinity, ease: 'easeInOut' }
      }
      className="relative inline-flex max-w-[calc(100vw-1.5rem)] flex-col py-3 pl-4 pr-10 sm:py-3.5 sm:pl-6 sm:pr-14 lg:pl-8"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-r from-emerald-canvas/84 via-[#07140F]/56 to-transparent backdrop-blur-md"
        style={{
          maskImage: 'linear-gradient(to right, #000 64%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, #000 64%, transparent 100%)',
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-2 left-0 w-0.5 bg-linear-to-b from-transparent via-gold-soft/85 to-transparent"
      />

      <div className="relative z-10">
        <div className="flex items-center gap-2">
          <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
            {!prefersReducedMotion && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-soft/75" />
            )}
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-gold-soft" />
          </span>
          <span className="text-[9.5px] font-medium tracking-[0.26em] text-gold-soft/90 uppercase">
            {copy.eyebrow}
          </span>
        </div>

        <p className="mt-1.5 flex items-baseline gap-2 text-alabaster-bright">
          <span className="font-editorial text-3xl leading-none text-gold-soft tabular-nums sm:text-[2.35rem]">
            {count}
          </span>
          <span className="text-[13px] font-normal tracking-tight text-[#F5F0E6]/95 sm:text-sm">
            {label}
          </span>
        </p>

        <p className="mt-1 text-[10.5px] tracking-[0.03em] text-[#A7A092]/85 tabular-nums">
          {copy.updatedPrefix} {formattedTime}
        </p>
      </div>
    </motion.aside>
  );
}
