import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Ticket,
  Wine,
  X,
} from 'lucide-react';

const FILTER_IDS = ['all', 'signature', 'classic'];

export function DrinkMenuPanel({ space, copy, onOpenVoucher }) {
  const drinksScrollRef = useRef(null);
  const dragStateRef = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    hasDragged: false,
  });

  const [drinkFilter, setDrinkFilter] = useState('all');
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [selectedDrink, setSelectedDrink] = useState(null);

  const allDrinks = useMemo(() => space?.items ?? [], [space?.items]);

  const filteredDrinks = useMemo(() => {
    if (drinkFilter === 'all') return allDrinks;
    return allDrinks.filter((drink) => drink.resolvedType === drinkFilter);
  }, [allDrinks, drinkFilter]);

  const updateScrollBounds = useCallback(() => {
    const el = drinksScrollRef.current;
    if (!el) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(maxScroll - el.scrollLeft > 8);
  }, []);

  useEffect(() => {
    setDrinkFilter('all');
    setSelectedDrink(null);
  }, [space?.id]);

  useEffect(() => {
    if (!selectedDrink) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setSelectedDrink(null);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [selectedDrink]);

  useEffect(() => {
    const el = drinksScrollRef.current;
    if (el) {
      el.scrollTo({ left: 0, top: 0, behavior: 'smooth' });
    }
    const frameId = window.requestAnimationFrame(updateScrollBounds);
    return () => window.cancelAnimationFrame(frameId);
  }, [drinkFilter, space?.id, filteredDrinks.length, updateScrollBounds]);

  useEffect(() => {
    const el = drinksScrollRef.current;
    if (!el) return undefined;

    updateScrollBounds();
    const observer = new ResizeObserver(updateScrollBounds);
    observer.observe(el);
    if (el.firstElementChild) {
      observer.observe(el.firstElementChild);
    }

    return () => observer.disconnect();
  }, [updateScrollBounds, filteredDrinks.length]);

  const scrollByCards = (direction) => {
    const el = drinksScrollRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0 || !drinksScrollRef.current) return;
    dragStateRef.current = {
      isDown: true,
      startX: e.pageX,
      scrollLeft: drinksScrollRef.current.scrollLeft,
      hasDragged: false,
    };
  };

  const handleMouseMove = (e) => {
    const drag = dragStateRef.current;
    const el = drinksScrollRef.current;
    if (!drag.isDown || !el) return;
    const dx = e.pageX - drag.startX;
    if (Math.abs(dx) > 6) {
      drag.hasDragged = true;
    }
    if (drag.hasDragged) {
      e.preventDefault();
      el.scrollLeft = drag.scrollLeft - dx;
      updateScrollBounds();
    }
  };

  const stopDrag = () => {
    dragStateRef.current.isDown = false;
  };

  const handleClickCapture = (e) => {
    if (dragStateRef.current.hasDragged) {
      e.stopPropagation();
      e.preventDefault();
      dragStateRef.current.hasDragged = false;
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between gap-3 lg:gap-5">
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

        <div className="flex w-full shrink-0 items-center gap-2 lg:w-auto">
          <div
            role="tablist"
            aria-label={copy.drinksFilterAria}
            className="grid w-full flex-1 grid-cols-3 gap-1.5 lg:w-88 lg:flex-none"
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

          {filteredDrinks.length > 1 && (
            <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
              <button
                type="button"
                onClick={() => scrollByCards(-1)}
                disabled={!canScrollLeft}
                aria-label="Drinks anteriores"
                className="flex h-10 w-10 items-center justify-center border border-alabaster/18 bg-[#07120E]/75 text-gold-soft transition-colors hover:border-gold-accent hover:text-alabaster-bright disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollByCards(1)}
                disabled={!canScrollRight}
                aria-label="Próximos drinks"
                className="flex h-10 w-10 items-center justify-center border border-alabaster/18 bg-[#07120E]/75 text-gold-soft transition-colors hover:border-gold-accent hover:text-alabaster-bright disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 items-stretch">
        <div
          ref={drinksScrollRef}
          onScroll={updateScrollBounds}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={stopDrag}
          onMouseLeave={stopDrag}
          onClickCapture={handleClickCapture}
          className="no-scrollbar flex min-h-0 w-full flex-1 snap-x snap-mandatory items-stretch gap-3.5 overflow-x-auto overflow-y-hidden pb-1 select-none sm:gap-4 sm:cursor-grab sm:active:cursor-grabbing lg:gap-5"
        >
          {filteredDrinks.length === 0 ? (
            <div className="flex h-full min-h-40 w-full flex-col items-center justify-center border border-alabaster/12 bg-[#07120E]/45 p-6 text-center">
              <Wine className="h-6 w-6 text-stone" aria-hidden="true" />
              <p className="mt-2 text-xs text-[#A7A092]">{copy.drinksEmpty}</p>
            </div>
          ) : (
            filteredDrinks.map((drink) => {
              const isSignature = drink.resolvedType === 'signature';
              const cardWidthClass =
                filteredDrinks.length === 1
                  ? 'w-[calc(100vw-2rem)] sm:w-96 lg:w-104'
                  : 'w-[82vw] max-w-84 sm:w-80 sm:max-w-none lg:w-84 xl:w-92';

              return (
                <article
                  key={drink.id}
                  role="button"
                  tabIndex={0}
                  aria-label={copy.drinkDetailsAria(drink.name)}
                  onClick={() => setSelectedDrink(drink)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedDrink(drink);
                    }
                  }}
                  className={`group flex h-full shrink-0 snap-center sm:snap-start flex-col overflow-hidden border backdrop-blur-md transition-colors cursor-pointer text-left ${cardWidthClass} ${
                    isSignature
                      ? 'border-gold-accent/40 bg-[#091813]/82 hover:border-gold-soft/75'
                      : 'border-alabaster/16 bg-[#07120E]/74 hover:border-gold-accent/45'
                  }`}
                >
                  <div className="relative h-40 min-[390px]:h-44 sm:h-48 lg:h-52 xl:h-56 w-full shrink-0 overflow-hidden bg-emerald-surface">
                    <img
                      src={drink.imageUrl}
                      alt={drink.imageAlt}
                      loading="lazy"
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-linear-to-t from-emerald-canvas/90 via-emerald-canvas/20 to-emerald-canvas/30"
                    />

                    <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                      <span className="bg-emerald-canvas/75 px-2 py-0.5 text-[10px] font-semibold tracking-[0.16em] text-gold-soft/95 tabular-nums backdrop-blur-xs">
                        {drink.indexLabel}
                      </span>
                      <span
                        className={`shrink-0 border px-2.5 py-0.5 text-[9.5px] font-medium tracking-[0.14em] uppercase backdrop-blur-sm ${
                          isSignature
                            ? 'border-gold-accent/60 bg-emerald-canvas/80 text-gold-soft'
                            : 'border-alabaster/22 bg-emerald-canvas/75 text-[#E6E0D3]'
                        }`}
                      >
                        {drink.displayCategory}
                      </span>
                    </div>
                  </div>

                  <div className="no-scrollbar flex min-h-0 flex-1 flex-col justify-between gap-2 overflow-y-auto overscroll-contain p-4 sm:p-5">
                    <div className="space-y-2">
                      <h3 className="font-editorial text-xl leading-snug text-alabaster-bright transition-colors group-hover:text-gold-soft sm:text-2xl">
                        {drink.name}
                      </h3>

                      <p className="whitespace-pre-line text-xs leading-relaxed text-limestone sm:text-[13px] sm:leading-relaxed">
                        {drink.displayIngredients}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-alabaster/10 text-[10px] font-medium tracking-[0.14em] text-gold-soft/90 uppercase">
                      <span>{copy.drinkTapHint}</span>
                      <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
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

      <AnimatePresence>
        {selectedDrink && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setSelectedDrink(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md sm:p-6"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={selectedDrink.name}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden border border-gold-accent/40 bg-[#07130F] shadow-2xl"
            >
              <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-emerald-surface">
                <img
                  src={selectedDrink.imageUrl}
                  alt={selectedDrink.imageAlt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#07130F] via-[#07130F]/25 to-black/40"
                />

                <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-emerald-canvas/80 px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] text-gold-soft tabular-nums backdrop-blur-xs">
                      {selectedDrink.indexLabel}
                    </span>
                    <span className="border border-gold-accent/55 bg-emerald-canvas/80 px-2.5 py-1 text-[10px] font-medium tracking-[0.14em] text-gold-soft uppercase backdrop-blur-xs">
                      {selectedDrink.displayCategory}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedDrink(null)}
                    aria-label={copy.drinkCloseAria}
                    className="flex h-9 w-9 items-center justify-center border border-alabaster/20 bg-emerald-canvas/80 text-alabaster-bright transition-colors hover:border-gold-accent hover:text-gold-soft cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="absolute inset-x-5 bottom-4">
                  <h3 className="font-editorial text-3xl leading-tight text-alabaster-bright sm:text-4xl">
                    {selectedDrink.name}
                  </h3>
                </div>
              </div>

              <div className="no-scrollbar flex-1 space-y-5 overflow-y-auto overscroll-contain p-5 sm:p-6">
                {selectedDrink.catalogIngredients?.length > 0 && (
                  <div className="space-y-2.5">
                    <p className="inline-flex items-center gap-1.5 text-[10.5px] font-medium tracking-[0.18em] text-gold-soft uppercase">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copy.drinkIngredientsTitle}</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selectedDrink.catalogIngredients.map((ingredient, index) => (
                        <span
                          key={`${ingredient}-${index}`}
                          className="border border-gold-accent/30 bg-gold-accent/10 px-3 py-1.5 text-xs text-alabaster-bright"
                        >
                          {ingredient}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {(selectedDrink.displayIngredients || selectedDrink.catalogDescription) && (
                  <div className="space-y-1.5">
                    <p className="text-[10.5px] font-medium tracking-[0.18em] text-stone uppercase">
                      {selectedDrink.catalogIngredients?.length > 0
                        ? copy.drinkNotesTitle
                        : copy.drinkIngredientsTitle}
                    </p>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-[#D7D1C5]">
                      {selectedDrink.displayIngredients || selectedDrink.catalogDescription}
                    </p>
                    {selectedDrink.catalogDescription &&
                      selectedDrink.catalogDescription !== selectedDrink.displayIngredients && (
                        <p className="whitespace-pre-line pt-1 text-xs leading-relaxed text-[#A7A092]">
                          {selectedDrink.catalogDescription}
                        </p>
                      )}
                  </div>
                )}

                {selectedDrink.allergyAlert && (
                  <div className="flex items-start gap-2.5 border border-warning/40 bg-warning/10 p-3.5 text-xs text-alabaster-bright">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                    <div>
                      <span className="font-semibold text-warning uppercase tracking-wider text-[10px]">
                        {copy.drinkAllergyLabel}
                      </span>
                      <p className="mt-0.5 whitespace-pre-line text-[#E7E1D6]">{selectedDrink.allergyAlert}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex shrink-0 items-center justify-between gap-3 border-t border-alabaster/12 bg-black/30 px-5 py-3.5 sm:px-6">
                <span className="text-[11px] text-[#9C9689]">{copy.nfcNote}</span>
                <button
                  type="button"
                  onClick={() => setSelectedDrink(null)}
                  className="button-glass h-9 min-h-0 px-4 py-0 text-[11px] uppercase"
                >
                  {copy.drinkCloseLabel}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
