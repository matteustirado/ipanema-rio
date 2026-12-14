import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  PenLine,
  RefreshCw,
  Share2,
  Ticket,
} from 'lucide-react';
import { useNewsDetail, useNewsList } from '../../hooks/useSiteQueries';
import { useUiStore } from '../../store/useUiStore';
import { useCopy, useLocale } from '../../i18n/useTranslation';
import { copyTextToClipboard } from '../../utils/clipboard';
import { CinematicImage } from '../../components/media/CinematicImage';
import { BlockRenderer } from './BlockRenderer';
import { NEWS_COPY } from './newsCopy';
import {
  formatNewsLongDate,
  formatNewsShortDate,
  normalizeNewsPost,
} from './newsUtils';

export function NewsArticleScene({ slug, onClose, onSelectPost }) {
  const scrollBodyRef = useRef(null);
  const [sharedCopied, setSharedCopied] = useState(false);

  const openVoucherView = useUiStore((state) => state.openVoucherView);
  const copy = useCopy(NEWS_COPY);
  const { locale } = useLocale();

  const {
    data: rawPost,
    isLoading,
    isError,
    error,
    refetch,
  } = useNewsDetail(slug);
  const { data: relatedData } = useNewsList({
    category: 'todos',
    page: 1,
    limit: 4,
  });

  const post = useMemo(
    () => normalizeNewsPost(rawPost, locale, copy),
    [rawPost, locale, copy]
  );

  const relatedPosts = useMemo(() => {
    const rawItems = Array.isArray(relatedData?.items) ? relatedData.items : [];
    return rawItems
      .filter((item) => item?.slug && item.slug !== slug)
      .slice(0, 2)
      .map((item) => normalizeNewsPost(item, locale, copy))
      .filter(Boolean);
  }, [relatedData?.items, slug, locale, copy]);

  useEffect(() => {
    setSharedCopied(false);
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [slug]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share && post) {
      try {
        await navigator.share({
          title: post.title,
          text: post.excerpt,
          url: shareUrl,
        });
        return;
      } catch {
        return;
      }
    }

    const ok = await copyTextToClipboard(shareUrl);
    if (!ok) {
      setSharedCopied(false);
      return;
    }
    setSharedCopied(true);
    window.setTimeout(() => setSharedCopied(false), 2200);
  };

  return (
    <div className="flex h-full w-full flex-col justify-center">
      <article className="panel-glass-smoked flex max-h-full w-full flex-col overflow-hidden lg:min-h-135">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-alabaster/10 bg-[#07120E]/85 px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-10 items-center gap-2 pr-2 text-xs tracking-[0.12em] text-gold-soft uppercase transition-colors hover:text-alabaster-bright cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{copy.backToNews}</span>
          </button>

          <div className="flex items-center gap-2.5">
            {post?.categoryLabel && (
              <span className="badge-gold">{post.categoryLabel}</span>
            )}

            {post && (
              <button
                type="button"
                onClick={handleShare}
                className="button-glass min-h-10 px-3.5 text-[11px] uppercase"
              >
                {sharedCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-gold-soft" aria-hidden="true" />
                    <span>{copy.linkCopied}</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden min-[400px]:inline">{copy.share}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        <div
          ref={scrollBodyRef}
          className="flex flex-1 flex-col justify-start overflow-x-hidden overflow-y-auto overscroll-contain p-4 sm:p-6 lg:px-8 lg:py-6"
        >
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="space-y-4 lg:col-span-7">
                <div className="h-4 w-32 animate-pulse bg-emerald-elevated" />
                <div className="h-10 w-4/5 animate-pulse bg-emerald-elevated" />
                <div className="h-24 w-full animate-pulse bg-emerald-elevated/70" />
              </div>
              <div className="aspect-video animate-pulse bg-emerald-elevated lg:col-span-5" />
            </div>
          ) : isError || !post ? (
            <div className="flex flex-col items-center gap-4 py-12 text-center">
              <p className="text-[11px] font-medium tracking-[0.22em] text-gold-accent uppercase">
                {error?.status === 404 ? copy.notFoundEyebrow : copy.errorEyebrow}
              </p>
              <h2 className="font-editorial text-2xl text-alabaster-bright sm:text-3xl">
                {error?.status === 404 ? copy.notFoundTitle : copy.errorTitle}
              </h2>
              <div className="mt-2 flex flex-wrap justify-center gap-3">
                {error?.status !== 404 && (
                  <button
                    type="button"
                    onClick={() => refetch()}
                    className="button-glass px-4 py-2 text-xs uppercase"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.retry}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-gold px-5 py-2 text-xs"
                >
                  {copy.backToNews}
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-4">
              {post.coverUrl && (
                <div className="min-w-0 lg:col-span-5 lg:col-start-8 lg:row-start-1">
                  <CinematicImage
                    src={post.coverUrl}
                    alt={post.coverAlt}
                    aspectClass="aspect-video"
                    lightingMode="night"
                    priority
                    caption={post.coverCaption || post.coverAlt}
                  />
                </div>
              )}

              <div className="flex min-w-0 flex-col justify-between lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:row-span-2">
                <header className="space-y-2 border-b border-alabaster/10 pb-3.5">
                  <h2 className="font-editorial text-balance text-2xl font-normal leading-tight text-alabaster-bright sm:text-3xl lg:text-[2.15rem] xl:text-[2.45rem]">
                    {post.title}
                  </h2>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs text-[#9C9689]">
                    <span className="inline-flex items-center gap-1.5 text-[#D7D1C5]">
                      <PenLine className="h-3.5 w-3.5 text-gold-accent" aria-hidden="true" />
                      <span>
                        {copy.byPrefix} {post.author}
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-[#6B675E]">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Calendar className="h-3.5 w-3.5 text-gold-accent" aria-hidden="true" />
                      <span>
                        {post.eventDate
                          ? `${copy.eventPrefix} · ${formatNewsLongDate(post.eventDate, locale)}`
                          : formatNewsLongDate(post.publishedAt, locale)}
                      </span>
                    </span>
                  </div>
                </header>

                <div className="flex flex-1 flex-col justify-start space-y-4 py-4 lg:py-5">
                  {post.excerpt && (
                    <p className="font-editorial text-base italic leading-relaxed text-gold-soft sm:text-lg">
                      {post.excerpt}
                    </p>
                  )}

                  <BlockRenderer blocks={post.blocks} />
                </div>

                {post.cta && (
                  <div className="flex flex-col items-stretch justify-between gap-3 border-t border-alabaster/10 pt-4 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <p className="text-[10px] font-medium tracking-[0.2em] text-gold-accent uppercase">
                        {post.cta.eyebrow}
                      </p>
                      <p className="mt-0.5 font-editorial text-lg leading-snug text-alabaster-bright sm:text-xl">
                        {post.cta.title}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => openVoucherView(post.cta.campaignId)}
                      className="btn-gold w-full shrink-0 px-5 py-2.5 text-xs whitespace-nowrap sm:w-auto"
                    >
                      <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{post.cta.buttonLabel}</span>
                    </button>
                  </div>
                )}
              </div>

              {relatedPosts.length > 0 && (
                <section
                  aria-label={copy.moreNews}
                  className="min-w-0 lg:col-span-5 lg:col-start-8 lg:row-start-2 lg:flex lg:flex-col lg:justify-end"
                >
                  <div className="border-t border-alabaster/10 pt-3.5">
                    <p className="text-[10px] font-medium tracking-[0.2em] text-gold-accent uppercase">
                      {copy.moreNews}
                    </p>
                    <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:gap-3">
                      {relatedPosts.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectPost(item.slug)}
                          className="card-glass group relative flex aspect-video w-full min-w-0 flex-col justify-between overflow-hidden p-2.5 text-left sm:p-3 cursor-pointer"
                        >
                          {item.coverUrl && (
                            <img
                              src={item.coverUrl}
                              alt=""
                              aria-hidden="true"
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="absolute inset-0 h-full w-full object-cover opacity-35 transition-transform duration-500 group-hover:scale-105"
                            />
                          )}
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-linear-to-t from-emerald-canvas/96 via-emerald-canvas/72 to-emerald-canvas/35"
                          />

                          <div className="relative z-10 flex items-center justify-between gap-1.5">
                            <span className="truncate text-[8.5px] font-medium tracking-[0.14em] text-gold-soft uppercase sm:text-[9.5px]">
                              {item.categoryLabel}
                            </span>
                            <ArrowUpRight
                              className="h-3 w-3 shrink-0 text-gold-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:h-3.5 sm:w-3.5"
                              aria-hidden="true"
                            />
                          </div>

                          <div className="relative z-10 min-w-0 space-y-0.5">
                            <p className="text-[9px] text-[#A7A092] tabular-nums sm:text-[10px]">
                              {formatNewsShortDate(
                                item.eventDate || item.publishedAt,
                                locale
                              )}
                            </p>
                            <p className="line-clamp-2 font-editorial text-xs leading-tight text-alabaster-bright transition-colors group-hover:text-gold-soft sm:text-base">
                              {item.title}
                            </p>
                            {item.excerpt && (
                              <p className="hidden text-[11px] text-limestone sm:line-clamp-1">
                                {item.excerpt}
                              </p>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </article>
    </div>
  );
}