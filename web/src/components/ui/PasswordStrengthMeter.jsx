const STRENGTH_BAR_COLORS = {
  weak: 'bg-[#E88073]',
  fair: 'bg-[#D99B52]',
  good: 'bg-gold-soft',
  strong: 'bg-[#6BD0A2]',
};

const STRENGTH_TEXT_COLORS = {
  weak: 'text-danger-soft',
  fair: 'text-[#E3B273]',
  good: 'text-gold-soft',
  strong: 'text-[#6BD0A2]',
};

export function PasswordStrengthMeter({
  strength,
  ariaLabel,
  labels,
  compact = false,
}) {
  const level = strength?.level || 'empty';
  const score = strength?.score || 0;

  return (
    <div aria-label={ariaLabel} className="mt-2 flex items-center gap-2">
      <div className="grid flex-1 grid-cols-4 gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={`h-1 w-full transition-colors duration-200 ${
              score >= segment
                ? STRENGTH_BAR_COLORS[level] || 'bg-gold-soft'
                : 'bg-alabaster/12'
            }`}
          />
        ))}
      </div>
      <span
        className={`shrink-0 font-medium uppercase ${
          compact ? 'text-[9.5px]' : 'text-[10px] tracking-[0.06em]'
        } ${
          level === 'empty'
            ? 'text-[#757066]'
            : STRENGTH_TEXT_COLORS[level] || 'text-gold-soft'
        }`}
      >
        {labels?.[level] || ''}
      </span>
    </div>
  );
}