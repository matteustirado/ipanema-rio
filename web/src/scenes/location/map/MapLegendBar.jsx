import { memo } from 'react';
import { Footprints } from 'lucide-react';
import { LANDMARKS } from './mapData';

export const MapLegendBar = memo(function MapLegendBar({
  landmarks = LANDMARKS,
  activeLandmark,
  metroDetailLabel,
  isActive = true,
  onSelect,
}) {
  const secondaryMeta = activeLandmark.isMetro
    ? metroDetailLabel
    : activeLandmark.scheduleLabel || null;

  return (
    <div className="mt-1 flex h-28 flex-col justify-start gap-1 overflow-hidden border-t border-alabaster/10 pt-2 sm:mt-1.5 sm:h-30 sm:gap-2 sm:pt-2.5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <p className="truncate text-[10px] font-medium tracking-[0.18em] text-gold-soft uppercase">
          {activeLandmark.label}
        </p>

        <div className="no-scrollbar flex shrink-0 items-center gap-1 overflow-x-auto">
          {landmarks.map((item) => {
            const isSelected = activeLandmark.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                tabIndex={isActive ? 0 : -1}
                onClick={() => onSelect(item.id)}
                className={`min-h-6 shrink-0 border-b px-1.5 text-[10px] tracking-[0.08em] uppercase transition-colors whitespace-nowrap sm:min-h-6.5 cursor-pointer ${
                  isSelected
                    ? 'border-gold-soft font-medium text-alabaster-bright'
                    : 'border-transparent text-stone hover:text-gold-soft'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-0.5 sm:space-y-1">
        {(activeLandmark.distance || secondaryMeta) && (
          <div className="flex flex-wrap items-center gap-2">
            {activeLandmark.distance && activeLandmark.duration && (
              <span className="inline-flex items-center gap-1 border border-gold-accent/35 bg-[#0A1813] px-2 py-0.5 text-[10px] font-medium text-gold-soft tabular-nums">
                <Footprints className="h-3 w-3" aria-hidden="true" />
                <span>
                  {activeLandmark.distance} · {activeLandmark.duration}
                </span>
              </span>
            )}
            {secondaryMeta && (
              <span className="text-[10px] text-[#9C9689] tabular-nums">
                {secondaryMeta}
              </span>
            )}
          </div>
        )}

        <p
          className={`${
            activeLandmark.hint ? 'truncate' : 'line-clamp-2'
          } text-[11px] leading-snug text-[#C8C1B4] sm:text-xs sm:leading-relaxed`}
        >
          {activeLandmark.detail}
        </p>

        {activeLandmark.hint && (
          <p className="truncate text-[10.5px] text-stone sm:text-[11px]">
            {activeLandmark.hint}
          </p>
        )}
      </div>
    </div>
  );
});
