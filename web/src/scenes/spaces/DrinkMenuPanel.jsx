import { useEffect, useMemo, useRef, useState } from 'react';
import { Ticket, Wine } from 'lucide-react';

const FILTER_IDS = ['all', 'signature', 'classic'];

export function DrinkMenuPanel({ space, copy, onOpenVoucher }) {
  const drinksScrollRef = useRef(null);
  const [drinkFilter, setDrinkFilter] = useState('all');

  const allDrinks = useMemo(() => space?.items ?? [], [space?.items]);

  const filteredDrinks = useMemo(() => {
    if (drinkFilter === 'all') return allDrinks;
    return allDrinks.filter((drink) => drink.resolvedType === drinkFilter);
  }, [allDrinks, drinkFilter]);

  useEffect(() => {
    setDrinkFilter('all');
  }, [space?.id]);

  useEffect(() => {
    if (drinksScrollRef.current) {
      drinksScrollRef.current.scrollTo({ left: 0, top: 0, behavior: 'smooth' });
    }
  }, [drinkFilter, space?.id]);

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between gap-3 lg:max-h-[calc(100%-4.5rem)] lg:flex-none lg:gap-6">
      <div className="flex shrink-0 flex-col gap-2.5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        <div className="min-w-0 lg:max-w-xl">
          <p className="inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.2em] text-gold-soft uppercase sm:text-[11px]">
            <Wine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{copy.drinksEyebrow}</span>
          </p>
          <h2 className="mt-1 font-editorial text-2xl font-normal leading-tight text-alabaster-bright min-[390px]:text-3xl lg:mt-1.5 lg:text-[2.5rem]">
            {space.detailTitle}
          </h2>
          {space.detailDescription && (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#C8C1B4] sm:mt-1.5 sm:line-clamp-none sm:text-sm">
              {space.detailDescription}
            </p>
          )}
        </div>

        <div
          role="tablist"
          aria-label={copy.drinksFilterAria}
          className="grid w-full shrink-0 grid-cols-3 gap-1.5 lg:w-88"
        >
          {FILTER_IDS.map((filterId) => {
            const isSelected = drinkFilter === filterId;
            return (
              <button
                key={filterId}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setDrinkFilter(filterId)}
                className={`flex h-9 w-full items-center justify-center border px-2 text-center text-[10.5px] tracking-[0.12em] uppercase transition-colors whitespace-nowrap sm:h-10 sm:text-[11px] cursor-pointer ${
                  isSelected
                    ? 'border-gold-accent bg-gold-accent font-semibold text-emerald-canvas'
                    : 'border-alabaster/16 bg-[#07120E]/65 text-[#C8C1B4] hover:border-gold-accent/55 hover:text-alabaster-bright'
                }`}
              >
                {copy.filters[filterId]}
              </button>
            );
          })}
        </div>
      </div>

      <div
        ref={drinksScrollRef}
        className="no-scrollbar flex min-h-0 flex-1 snap-x snap-mandatory gap-3 overflow-x-auto overflow-y-hidden pb-0.5 sm:block sm:snap-none sm:overflow-x-hidden sm:overflow-y-auto sm:overscroll-contain sm:pr-0.5 lg:pr-0"
      >
        {filteredDrinks.length === 0 ? (
          <div className="flex h-full min-h-36 w-full flex-col items-center justify-center border border-alabaster/12 bg-[#07120E]/45 p-6 text-center">
            <Wine className="h-6 w-6 text-stone" aria-hidden="true" />
            <p className="mt-2 text-xs text-[#A7A092]">{copy.drinksEmpty}</p>
          </div>
        ) : (
          <div className="flex h-full w-max gap-3 sm:grid sm:h-auto sm:w-full sm:grid-cols-2 sm:gap-3.5 lg:grid-cols-2 lg:gap-4 xl:grid-cols-3">
            {filteredDrinks.map((drink) => {
              const isSignature = drink.resolvedType === 'signature';
              const mobileCardWidth =
                filteredDrinks.length === 1
                  ? 'w-[calc(100vw-2rem)]'
                  : 'w-[78vw] max-w-72';

              return (
                <article
                  key={drink.id}
                  className={`group flex h-full shrink-0 snap-center flex-col overflow-hidden border backdrop-blur-md transition-colors sm:h-auto sm:w-auto sm:max-w-none lg:h-34 lg:flex-row lg:items-stretch xl:h-36 ${mobileCardWidth} ${
                    isSignature
                      ? 'border-gold-accent/40 bg-[#091813]/78 hover:border-gold-soft/70'
                      : 'border-alabaster/14 bg-[#07120E]/70 hover:border-gold-accent/45'
                  }`}
                >
                  <div className="relative min-h-36 flex-1 w-full overflow-hidden bg-emerald-surface sm:aspect-16/10 sm:min-h-0 sm:flex-none lg:aspect-auto lg:h-full lg:w-30 lg:shrink-0 xl:w-32">
                    <img
                      src={drink.imageUrl}
                      alt={drink.imageAlt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-linear-to-t from-emerald-canvas/92 via-emerald-canvas/25 to-emerald-canvas/35 lg:bg-linear-to-r lg:from-emerald-canvas/25 lg:via-transparent lg:to-[#07120E]/55"
                    />

                    <div className="absolute inset-x-3 top-2.5 flex items-center justify-between gap-2 lg:inset-x-2.5 lg:top-2.5">
                      <span className="text-[9.5px] font-semibold tracking-[0.16em] text-gold-soft/90 tabular-nums lg:bg-emerald-canvas/70 lg:px-1.5 lg:py-0.5 lg:text-[9px] lg:backdrop-blur-xs">
                        {drink.indexLabel}
                      </span>
                      <span
                        className={`shrink-0 border px-2 py-0.5 text-[9px] font-medium tracking-[0.14em] uppercase backdrop-blur-sm lg:hidden ${
                          isSignature
                            ? 'border-gold-accent/55 bg-emerald-canvas/78 text-gold-soft'
                            : 'border-alabaster/20 bg-emerald-canvas/72 text-[#E6E0D3]'
                        }`}
                      >
                        {drink.displayCategory}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col justify-between p-3.5 sm:flex-1 sm:p-4 lg:min-w-0 lg:justify-center lg:gap-1.5 lg:px-4 lg:py-3.5">
                    <span
                      className={`hidden text-[9.5px] font-medium tracking-[0.18em] uppercase lg:block ${
                        isSignature ? 'text-gold-soft' : 'text-[#9C9689]'
                      }`}
                    >
                      {drink.displayCategory}
                    </span>

                    <h3 className="truncate font-editorial text-xl leading-snug text-alabaster-bright transition-colors group-hover:text-gold-soft lg:text-[1.28rem]">
                      {drink.name}
                    </h3>

                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-limestone sm:line-clamp-none lg:mt-0 lg:line-clamp-3 lg:text-[11.5px] lg:leading-snug">
                      {drink.displayIngredients}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <footer className="flex shrink-0 flex-col gap-2 border-t border-alabaster/12 pt-2.5 sm:flex-row sm:items-center sm:justify-between lg:pt-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#9C9689]">
          <span className="tabular-nums text-gold-soft">
            {copy.drinksCount(filteredDrinks.length)}
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-[#6B675E]">
            ·
          </span>
          <span className="hidden sm:inline">{copy.nfcNote}</span>
        </div>

        <button
          type="button"
          onClick={onOpenVoucher}
          className="btn-gold h-10 min-h-0 w-full justify-center px-5 py-0 text-xs sm:w-auto lg:h-11"
        >
          <Ticket className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="sm:hidden">{copy.ctaInviteShort}</span>
          <span className="hidden sm:inline">{copy.ctaInvite}</span>
        </button>
      </footer>
    </div>
  );
}