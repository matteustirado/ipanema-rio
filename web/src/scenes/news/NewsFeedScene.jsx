import { useMemo, useRef } from 'react';
import { ArrowUpRight, Calendar, Newspaper, Sparkles } from 'lucide-react';
import { useNewsList } from '../../hooks/useSiteQueries';
import { useUiStore } from '../../store/useUiStore';
import { useCopy, useLocale } from '../../i18n/useTranslation';
import { NEWS_CATEGORY_IDS, NEWS_COPY, NEWS_FEED_LIMIT } from './newsCopy';
import { formatNewsShortDate, normalizeNewsPost } from './newsUtils';

export function NewsFeedScene({ isActive = true, onOpenPost }) {
  const category = useUiStore((state) => state.newsCategory);
  const setCategory = useUiStore((state) => state.setNewsCategory);
  const copy = useCopy(NEWS_COPY);
  const { locale } = useLocale();
  const tabRefs = useRef({});

  const { data, isLoading, isError, refetch } = useNewsList({
    category,
    page: 1,
    limit: NEWS_FEED_LIMIT,
  });

  const posts = useMemo(() => {
    const rawItems = Array.isArray(data?.items) ? data.items : [];
    return rawItems
      .slice(0, NEWS_FEED_LIMIT)
      .map((item) => normalizeNewsPost(item, locale, copy))
      .filter(Boolean);
  }, [data?.items, locale, copy]);

  const handleCategoryKeyDown = (event, currentIndex) => {
    let nextIndex = null;

    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % NEWS_CATEGORY_IDS.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex =
        (currentIndex - 1 + NEWS_CATEGORY_IDS.length) % NEWS_CATEGORY_IDS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = NEWS_CATEGORY_IDS.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    const targetId = NEWS_CATEGORY_IDS[nextIndex];
    setCategory(targetId);
    tabRefs.current[targetId]?.focus();
  };

  return (
    <div className="flex w-full flex-col gap-4 pb-4 sm:gap-6 lg:h-full lg:justify-center lg:pb-0">
      <div className="flex flex-col justify-between gap-3.5 lg:flex-row lg:items-end">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-medium tracking-[0.2em] text-gold-soft uppercase sm:text-[11px]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.eyebrow}</span>
          </div>
          <h2 className="mt-2 font-editorial text-balance text-2xl font-normal leading-tight text-alabaster-bright min-[390px]:text-3xl sm:text-4xl lg:text-[2.85rem]">
            {copy.title}
          </h2>
        </div>

        <div
          role="tablist"
          aria-label={copy.filterAria}
          className="grid w-full grid-cols-2 gap-1.5 sm:w-132 sm:grid-cols-4 sm:gap-2"
        >
          {NEWS_CATEGORY_IDS.map((id, index) => {
            const selected = category === id;
            return (
              <button
                key={id}
                ref={(el) => {
                  tabRefs.current[id] = el;
                }}
                type="button"
                role="tab"
                tabIndex={isActive ? (selected ? 0 : -1) : -1}
                aria-selected={selected}
                onClick={() => setCategory(id)}
                onKeyDown={(event) => handleCategoryKeyDown(event, index)}
                className={`flex h-10 w-full items-center justify-center border px-2 text-center text-[11px] tracking-widest uppercase transition-colors whitespace-nowrap cursor-pointer ${
                  selected
                    ? 'border-gold-accent bg-gold-accent font-semibold text-emerald-canvas'
                    : 'border-alabaster/16 bg-emerald-deep/78 text-[#C8C1B4] hover:border-gold-accent/55 hover:text-alabaster-bright'
                }`}
              >
                {copy.categories[id]}
              </button>
            );
          })}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5">
          {[0, 1, 2].map((item) => (
            <div key={item} className="panel-glass-smoked space-y-3 p-4">
              <div className="aspect-video animate-pulse bg-emerald-elevated" />
              <div className="h-4 w-24 animate-pulse bg-emerald-elevated" />
              <div className="h-6 w-full animate-pulse bg-emerald-elevated" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="panel-glass-smoked flex flex-col items-center gap-3 p-6 text-center">
          <p className="text-sm text-danger-soft">{copy.errorMessage}</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="button-glass px-4 py-2 text-xs uppercase"
          >
            {copy.retry}
          </button>
        </div>
      ) : posts.length === 0 ? (
        <div className="panel-glass-smoked flex flex-col items-center gap-2.5 p-8 text-center">
          <Newspaper className="h-7 w-7 text-stone" aria-hidden="true" />
          <p className="font-editorial text-xl text-alabaster-bright">{copy.emptyTitle}</p>
          {category !== 'todos' && (
            <button
              type="button"
              onClick={() => setCategory('todos')}
              className="button-glass mt-1 px-4 py-2 text-xs uppercase"
            >
              {copy.seeAll}
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4 lg:no-scrollbar lg:flex-row lg:snap-x lg:snap-mandatory lg:overflow-x-auto lg:gap-5 lg:pb-1">
          {posts.map((post) => (
            <button
              key={post.id}
              type="button"
              tabIndex={isActive ? 0 : -1}
              onClick={() => onOpenPost(post.slug)}
              className="card-glass group flex w-full flex-col overflow-hidden text-left lg:w-[calc((100%-2.5rem)/3)] lg:shrink-0 lg:snap-start cursor-pointer"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-emerald-surface">
                {post.coverUrl && (
                  <img
                    src={post.coverUrl}
                    alt={post.coverAlt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
                <span className="badge-gold absolute top-3 left-3 backdrop-blur-md">
                  {post.categoryLabel}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] text-stone tabular-nums">
                    <Calendar className="h-3.5 w-3.5 text-gold-accent" aria-hidden="true" />
                    <span>
                      {post.eventDate
                        ? `${copy.eventPrefix} · ${formatNewsShortDate(post.eventDate, locale)}`
                        : formatNewsShortDate(post.publishedAt, locale)}
                    </span>
                  </div>

                  <h3 className="mt-2 font-editorial text-xl leading-snug text-alabaster-bright transition-colors group-hover:text-gold-soft line-clamp-2 sm:text-2xl">
                    {post.title}
                  </h3>

                  {post.excerpt && (
                    <p className="mt-2 text-xs leading-relaxed text-[#A7A092] line-clamp-2">
                      {post.excerpt}
                    </p>
                  )}
                </div>

                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-gold-soft">
                  <span>{copy.readPost}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}