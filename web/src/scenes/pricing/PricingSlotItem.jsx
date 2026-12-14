import { Moon, Sun } from 'lucide-react';
import { formatPriceBRL } from './pricingUtils';

export function PricingSlotItem({
  slot,
  slotCopy,
  isCurrentSlot,
  currentSlotBadge,
  compact = false,
}) {
  const PeriodIcon = slot.id === 'day' ? Sun : Moon;

  if (compact) {
    return (
      <div
        className={`flex items-center justify-between gap-3 border px-3 py-2.5 min-[390px]:px-3.5 min-[390px]:py-3 ${
          isCurrentSlot
            ? 'border-gold-accent/45 border-l-2 border-l-gold-soft bg-gold-accent/9'
            : 'border-alabaster/10 bg-emerald-canvas/42'
        }`}
      >
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <PeriodIcon
              className={`h-3.5 w-3.5 shrink-0 ${
                isCurrentSlot ? 'text-gold-soft' : 'text-stone'
              }`}
              aria-hidden="true"
            />
            <span
              className={`text-xs font-medium min-[390px]:text-[13px] ${
                isCurrentSlot ? 'text-alabaster-bright' : 'text-[#D7D1C5]'
              }`}
            >
              {slotCopy.periodName}
            </span>
            {isCurrentSlot && (
              <span className="text-[9px] font-medium tracking-[0.14em] text-gold-soft uppercase">
                · {currentSlotBadge}
              </span>
            )}
          </div>
          <p className="text-[11px] text-[#9C9689] tabular-nums">
            {slotCopy.label}
          </p>
        </div>

        <span
          className={`shrink-0 font-editorial text-2xl leading-none tabular-nums min-[390px]:text-[1.85rem] ${
            isCurrentSlot ? 'text-gold-soft' : 'text-alabaster-bright'
          }`}
        >
          {formatPriceBRL(slot.price)}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-between gap-4 border px-4 py-3.5 ${
        isCurrentSlot
          ? 'border-gold-accent/45 border-l-2 border-l-gold-soft bg-gold-accent/9'
          : 'border-alabaster/10 bg-emerald-canvas/40'
      }`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <PeriodIcon
            className={`h-3.5 w-3.5 shrink-0 ${
              isCurrentSlot ? 'text-gold-soft' : 'text-stone'
            }`}
            aria-hidden="true"
          />
          <p
            className={`text-sm font-medium ${
              isCurrentSlot ? 'text-alabaster-bright' : 'text-[#D7D1C5]'
            }`}
          >
            {slotCopy.periodName}
          </p>
        </div>

        <div className="mt-1 flex items-center gap-2 text-xs text-[#9C9689] tabular-nums">
          <span>{slotCopy.label}</span>
          {isCurrentSlot && (
            <span className="text-[10px] font-medium tracking-[0.14em] text-gold-soft uppercase">
              · {currentSlotBadge}
            </span>
          )}
        </div>
      </div>

      <p
        className={`shrink-0 font-editorial text-3xl leading-none tabular-nums xl:text-[2.15rem] ${
          isCurrentSlot ? 'text-gold-soft' : 'text-alabaster-bright'
        }`}
      >
        {formatPriceBRL(slot.price)}
      </p>
    </div>
  );
}