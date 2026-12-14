import { AlertTriangle, ArrowUpRight, Info, Sparkles } from 'lucide-react';

const CALLOUT_STYLES = {
  gold: {
    container: 'border-l-2 border-gold-soft bg-gold-accent/8',
    title: 'text-gold-soft',
    Icon: Sparkles,
  },
  info: {
    container: 'border-l-2 border-[#6BD0A2] bg-[#6BD0A2]/[0.07]',
    title: 'text-[#6BD0A2]',
    Icon: Info,
  },
  warning: {
    container: 'border-l-2 border-danger-soft bg-danger-soft/8',
    title: 'text-danger-soft',
    Icon: AlertTriangle,
  },
};

export function BlockRenderer({ blocks = [] }) {
  if (!Array.isArray(blocks) || blocks.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {blocks.map((block) => {
        switch (block.type) {
          case 'heading': {
            const HeadingTag = block.level === 2 ? 'h2' : 'h3';
            return (
              <HeadingTag
                key={block.id}
                className={`pt-1 font-editorial leading-snug text-alabaster-bright wrap-break-word ${
                  block.level === 2
                    ? 'text-2xl sm:text-[1.75rem]'
                    : 'text-xl sm:text-2xl'
                }`}
              >
                {block.text}
              </HeadingTag>
            );
          }

          case 'paragraph':
            return (
              <p
                key={block.id}
                className="text-sm leading-relaxed text-[#C8C1B4] wrap-break-word"
              >
                {block.text}
              </p>
            );

          case 'image':
            return (
              <figure key={block.id} className="space-y-1.5">
                <div className="overflow-hidden border border-alabaster/12 bg-emerald-surface">
                  <img
                    src={block.url}
                    alt={block.alt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="aspect-video w-full object-cover"
                  />
                </div>
                {block.caption && (
                  <figcaption className="font-editorial text-xs italic text-[#A7A092]">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            );

          case 'gallery': {
            const colsClass =
              block.items.length === 1
                ? 'grid-cols-1'
                : block.items.length === 2
                  ? 'grid-cols-2'
                  : 'grid-cols-2 sm:grid-cols-3';

            return (
              <div key={block.id} className={`grid gap-2.5 ${colsClass}`}>
                {block.items.map((item) => (
                  <figure key={item.id} className="space-y-1">
                    <div className="overflow-hidden border border-alabaster/12 bg-emerald-surface">
                      <img
                        src={item.url}
                        alt={item.alt}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="aspect-4/3 w-full object-cover"
                      />
                    </div>
                    {item.caption && (
                      <figcaption className="text-[11px] leading-snug text-[#9C9689]">
                        {item.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            );
          }

          case 'list': {
            const ListTag = block.ordered ? 'ol' : 'ul';
            return (
              <ListTag
                key={block.id}
                className={`space-y-1.5 pl-5 text-sm leading-relaxed text-[#C8C1B4] ${
                  block.ordered
                    ? 'list-decimal marker:text-gold-soft'
                    : 'list-disc marker:text-gold-accent'
                }`}
              >
                {block.items.map((item, idx) => (
                  <li key={`${block.id}-item-${idx}`}>{item}</li>
                ))}
              </ListTag>
            );
          }

          case 'quote':
            return (
              <blockquote
                key={block.id}
                className="border-l-2 border-gold-accent pl-4 py-1"
              >
                <p className="font-editorial text-lg italic leading-relaxed text-[#F5F0E6]">
                  “{block.text}”
                </p>
                {block.author && (
                  <footer className="mt-1 text-xs tracking-[0.12em] text-gold-accent uppercase">
                    — {block.author}
                  </footer>
                )}
              </blockquote>
            );

          case 'callout': {
            const toneStyle = CALLOUT_STYLES[block.tone] || CALLOUT_STYLES.gold;
            const CalloutIcon = toneStyle.Icon;

            return (
              <aside
                key={block.id}
                className={`flex items-start gap-3 px-4 py-3 ${toneStyle.container}`}
              >
                <CalloutIcon
                  className={`mt-0.5 h-4 w-4 shrink-0 ${toneStyle.title}`}
                  aria-hidden="true"
                />
                <div className="min-w-0 space-y-1">
                  {block.title && (
                    <p
                      className={`text-xs font-medium tracking-[0.14em] uppercase ${toneStyle.title}`}
                    >
                      {block.title}
                    </p>
                  )}
                  {block.text && (
                    <p className="text-xs leading-relaxed text-[#E7E1D6] sm:text-[13px]">
                      {block.text}
                    </p>
                  )}
                </div>
              </aside>
            );
          }

          case 'info_grid':
            return (
              <dl
                key={block.id}
                className="grid grid-cols-2 gap-3 border-y border-alabaster/12 py-3.5 sm:grid-cols-3"
              >
                {block.items.map((item) => (
                  <div key={item.id} className="min-w-0">
                    <dt className="text-[10px] tracking-[0.16em] text-stone uppercase">
                      {item.label}
                    </dt>
                    <dd className="mt-0.5 text-xs font-medium text-[#F5F0E6] sm:text-sm">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            );

          case 'button':
            return (
              <div key={block.id} className="pt-1">
                <a
                  href={block.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={
                    block.variant === 'gold'
                      ? 'btn-gold inline-flex h-10 min-h-0 px-5 py-0 text-xs'
                      : 'button-glass inline-flex h-10 min-h-0 gap-1.5 px-4 py-0 text-xs uppercase'
                  }
                >
                  <span>{block.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            );

          case 'divider':
            return (
              <hr
                key={block.id}
                className="border-0 border-t border-alabaster/12 my-1"
              />
            );

          default:
            return null;
        }
      })}
    </div>
  );
}