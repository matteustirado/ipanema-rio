import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Ticket,
} from 'lucide-react';

export function SpaceTourPanel({ space, copy, onOpenVoucher }) {
  const prefersReducedMotion = useReducedMotion();
  const [zoneIndex, setZoneIndex] = useState(0);

  const zones = space?.zones ?? [];
  const safeIndex = zoneIndex < zones.length ? zoneIndex : 0;
  const activeZone = zones[safeIndex] ?? null;

  useEffect(() => {
    setZoneIndex(0);
  }, [space?.id]);

  useEffect(() => {
    if (zones.length <= 1) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'ArrowRight') {
        setZoneIndex((prev) => (prev + 1) % zones.length);
      } else if (event.key === 'ArrowLeft') {
        setZoneIndex((prev) => (prev - 1 + zones.length) % zones.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zones.length]);

  const handleStepZone = (delta) => {
    if (zones.length <= 1) return;
    setZoneIndex((prev) => (prev + delta + zones.length) % zones.length);
  };

  if (zones.length === 0) {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center border border-alabaster/12 bg-[#07120E]/50 p-6 text-center">
        <Compass className="h-6 w-6 text-stone" aria-hidden="true" />
        <p className="mt-2 text-xs text-[#A7A092]">{copy.zonesEmpty}</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between gap-3 lg:grid lg:max-h-126 lg:grid-cols-12 lg:items-center lg:gap-10 xl:gap-12">
      <div className="flex shrink-0 flex-col gap-2 lg:col-span-7 lg:gap-3">
        <div className="relative aspect-16/10 max-h-[30vh] w-full overflow-hidden border border-alabaster/14 bg-[#07120E] sm:max-h-[36vh] lg:max-h-none">
          <AnimatePresence mode="wait">
            {activeZone && (
              <motion.div
                key={`${space.id}-${activeZone.id}`}
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }
                }
                animate={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }
                }
                exit={{ opacity: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0.14 : 0.34,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="h-full w-full"
              >
                <img
                  src={activeZone.imageUrl}
                  alt={activeZone.imageAlt}
                  referrerPolicy="no-referrer"
                  style={{ objectPosition: activeZone.objectPosition }}
                  className="h-full w-full object-cover"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-linear-to-t from-emerald-canvas/82 via-transparent to-emerald-canvas/45"
          />

          <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2 sm:inset-x-4 sm:top-3.5">
            <span className="border border-gold-accent/45 bg-emerald-canvas/78 px-2 py-0.5 text-[10px] font-medium tracking-[0.16em] text-gold-soft uppercase tabular-nums backdrop-blur-sm">
              {activeZone?.indexLabel} / {String(zones.length).padStart(2, '0')}
            </span>

            <div className="flex flex-wrap justify-end gap-1.5">
              {(activeZone?.tags ?? []).slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="border border-alabaster/16 bg-emerald-canvas/72 px-2 py-0.5 text-[9.5px] tracking-widest text-[#EAE4D8] uppercase backdrop-blur-sm"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {zones.length > 1 && (
            <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 sm:inset-x-4 sm:bottom-3.5">
              <p className="truncate text-[10.5px] font-medium tracking-[0.14em] text-[#F5F0E6]/92 uppercase">
                {activeZone?.shortLabel}
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStepZone(-1)}
                  aria-label={copy.prevAngleAria}
                  className="flex h-8 w-8 items-center justify-center border border-alabaster/20 bg-emerald-canvas/78 text-alabaster-bright backdrop-blur-sm transition-colors hover:border-gold-accent hover:text-gold-soft sm:h-9 sm:w-9 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStepZone(1)}
                  aria-label={copy.nextAngleAria}
                  className="flex h-8 w-8 items-center justify-center border border-alabaster/20 bg-emerald-canvas/78 text-alabaster-bright backdrop-blur-sm transition-colors hover:border-gold-accent hover:text-gold-soft sm:h-9 sm:w-9 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>

        {zones.length > 1 && (
          <div
            role="tablist"
            aria-label={copy.zonesAria}
            className="no-scrollbar grid auto-cols-fr grid-flow-col gap-1.5 overflow-x-auto sm:gap-2.5"
          >
            {zones.map((zone, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={zone.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setZoneIndex(idx)}
                  className={`group relative flex h-12 min-w-24 items-end overflow-hidden border p-2 text-left transition-colors sm:h-16 sm:p-2.5 cursor-pointer ${
                    isSelected
                      ? 'border-gold-soft'
                      : 'border-alabaster/14 opacity-70 hover:border-gold-accent/60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={zone.imageUrl}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: zone.objectPosition }}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-linear-to-t from-emerald-canvas/92 via-emerald-canvas/48 to-transparent"
                  />
                  <div className="relative z-10 flex min-w-0 items-baseline gap-1.5">
                    <span
                      className={`text-[9.5px] font-semibold tabular-nums ${
                        isSelected ? 'text-gold-soft' : 'text-[#A7A092]'
                      }`}
                    >
                      {zone.indexLabel}
                    </span>
                    <span className="truncate text-[10.5px] font-medium tracking-[0.06em] text-alabaster-bright uppercase sm:text-[11px]">
                      {zone.shortLabel}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex min-h-0 flex-1 flex-col justify-between gap-2.5 lg:col-span-5 lg:h-full lg:justify-center lg:gap-5">
        <AnimatePresence mode="wait">
          {activeZone && (
            <motion.div
              key={`${space.id}-${activeZone.id}-text`}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-2 lg:space-y-3.5"
            >
              <p className="inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.2em] text-gold-soft uppercase sm:text-[11px]">
                <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {copy.tourEyebrow} · {space.shortName}
                </span>
              </p>

              <h2 className="font-editorial text-balance text-2xl font-normal leading-tight text-alabaster-bright min-[390px]:text-[1.65rem] sm:text-3xl lg:text-[2.45rem]">
                {activeZone.title}
              </h2>

              <p className="line-clamp-3 text-xs leading-relaxed text-[#D8D2C5]/92 sm:text-sm lg:line-clamp-none">
                {activeZone.description}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {(space.areaSqm || space.hours || activeZone?.atmosphere) && (
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 border-y border-alabaster/12 py-2.5 lg:gap-y-3.5 lg:py-4">
            {space.areaSqm && (
              <div className="min-w-0">
                <dt className="text-[9.5px] tracking-[0.16em] text-stone uppercase lg:text-[10px]">
                  {copy.areaLabel}
                </dt>
                <dd className="mt-0.5 truncate text-xs text-[#F5F0E6] tabular-nums lg:text-sm">
                  {space.areaSqm}
                </dd>
              </div>
            )}

            {space.hours && (
              <div className="min-w-0">
                <dt className="text-[9.5px] tracking-[0.16em] text-stone uppercase lg:text-[10px]">
                  {copy.hoursLabel}
                </dt>
                <dd className="mt-0.5 truncate text-xs text-[#F5F0E6] tabular-nums lg:text-sm">
                  {space.hours}
                </dd>
              </div>
            )}

            {activeZone?.atmosphere && (
              <div className="col-span-2 min-w-0 border-t border-alabaster/8 pt-2">
                <dt className="text-[9.5px] tracking-[0.16em] text-stone uppercase lg:text-[10px]">
                  {copy.atmosphereLabel}
                </dt>
                <dd className="mt-0.5 truncate text-xs text-gold-soft lg:text-sm">
                  {activeZone.atmosphere}
                </dd>
              </div>
            )}
          </dl>
        )}

        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenVoucher}
            className="btn-gold h-10 min-h-0 w-full justify-center px-5 py-0 text-xs sm:w-auto lg:h-11"
          >
            <Ticket className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">{copy.ctaInviteShort}</span>
            <span className="hidden sm:inline">{copy.ctaInvite}</span>
          </button>
        </div>
      </div>
    </div>
  );
}