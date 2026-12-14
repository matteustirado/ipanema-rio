import { useEffect, useState } from 'react';
import { AtSign, Calendar, Check, Copy, Sparkles, User, X } from 'lucide-react';
import { useCopy, useLocale } from '../../i18n/useTranslation';
import { copyTextToClipboard } from '../../utils/clipboard';
import { VOUCHER_COPY } from './voucherCopy';
import { formatEventDateKey } from './voucherUtils';

export function VoucherTicketPanel({ ticket, onClose }) {
  const { locale } = useLocale();
  const copy = useCopy(VOUCHER_COPY).ticket;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [ticket?.code]);

  if (!ticket) return null;

  const displayDate =
    formatEventDateKey(ticket.eventDateKey, locale) || ticket.eventDateLabel;

  const handleCopyCode = async () => {
    const ok = await copyTextToClipboard(ticket.code);
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2400);
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden border border-dashed border-gold-accent/60 bg-[#07130F]/78 backdrop-blur-md">
      <div className="flex shrink-0 items-center justify-between gap-2 px-5 pt-4 pb-2 sm:px-6">
        <div className="flex min-w-0 items-center gap-1.5 text-[10px] font-medium tracking-[0.22em] text-gold-soft uppercase">
          <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span className="truncate">{copy.brandHeader}</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={copy.closeAria}
          className="flex h-8 w-8 shrink-0 items-center justify-center text-[#A7A092] transition-colors hover:text-gold-soft cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col justify-center overflow-x-hidden overflow-y-auto px-5 py-3 sm:px-6">
        <div className="space-y-4">
          <div className="space-y-2">
            {(ticket.shortTitle || ticket.badge) && (
              <span className="badge-gold py-0.5 text-[10px]">
                {ticket.shortTitle || ticket.badge}
              </span>
            )}

            <h3 className="font-editorial text-balance text-2xl leading-[1.08] text-alabaster-bright min-[390px]:text-3xl sm:text-[2.15rem]">
              {ticket.discountLabel || ticket.title}
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-alabaster/10 pt-3.5 sm:grid-cols-12 sm:gap-4">
            <div className="min-w-0 sm:col-span-7">
              <p className="inline-flex items-center gap-1.5 text-[9.5px] tracking-[0.18em] text-stone uppercase">
                <User className="h-3 w-3 text-gold-accent" aria-hidden="true" />
                <span>{copy.holderLabel}</span>
              </p>
              <p className="mt-1 truncate font-editorial text-lg leading-tight text-alabaster-bright min-[390px]:text-xl">
                {ticket.visitorName}
              </p>
              {ticket.username && (
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-gold-soft">
                  <AtSign className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{ticket.username}</span>
                </p>
              )}
            </div>

            <div className="min-w-0 border-l border-alabaster/10 pl-3 sm:col-span-5 sm:pl-4">
              <p className="inline-flex items-center gap-1.5 text-[9.5px] tracking-[0.18em] text-stone uppercase">
                <Calendar className="h-3 w-3 text-gold-accent" aria-hidden="true" />
                <span>{copy.validDateLabel}</span>
              </p>
              <p className="mt-1 font-editorial text-lg leading-tight text-gold-soft tabular-nums min-[390px]:text-xl">
                {displayDate}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative flex h-5 shrink-0 items-center" aria-hidden="true">
        <span className="absolute -left-2.75 h-5 w-5 rounded-full border border-dashed border-gold-accent/55 bg-emerald-canvas" />
        <div className="mx-3.5 w-full border-t border-dashed border-gold-accent/40" />
        <span className="absolute -right-2.75 h-5 w-5 rounded-full border border-dashed border-gold-accent/55 bg-emerald-canvas" />
      </div>

      <div className="flex shrink-0 flex-col gap-3 px-5 pt-2.5 pb-4 sm:px-6 sm:pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-medium tracking-[0.18em] text-gold-accent uppercase">
              {copy.codeLabel}
            </p>
            <span className="truncate text-[10px] text-[#9C9689]">
              {copied ? copy.copiedHint : copy.clickToCopy}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopyCode}
            aria-label={copy.copyAria(ticket.code)}
            className={`group flex w-full min-w-0 items-center justify-between gap-2 border border-dashed px-4 py-3 text-left transition-colors cursor-pointer ${
              copied
                ? 'border-gold-soft bg-[#173026]/90'
                : 'border-gold-accent/55 bg-emerald-canvas/70 hover:border-gold-soft hover:bg-[#0D1F18]/80'
            }`}
          >
            <code className="min-w-0 truncate font-mono text-base font-semibold tracking-[0.16em] text-gold-soft tabular-nums sm:text-lg sm:tracking-[0.2em]">
              {ticket.code}
            </code>

            <span className="inline-flex shrink-0 items-center gap-1.5 text-[10px] font-medium tracking-[0.12em] text-alabaster-bright uppercase">
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-gold-soft" aria-hidden="true" />
                  <span className="text-gold-soft">{copy.copied}</span>
                </>
              ) : (
                <>
                  <Copy
                    className="h-3.5 w-3.5 text-gold-accent transition-transform group-hover:scale-105"
                    aria-hidden="true"
                  />
                  <span className="hidden min-[400px]:inline">{copy.copy}</span>
                </>
              )}
            </span>
          </button>
        </div>

        {ticket.rules && (
          <div className="space-y-1">
            <p className="text-[10px] font-medium tracking-[0.18em] text-gold-accent uppercase">
              {copy.rulesLabel}
            </p>
            <p className="text-[11px] leading-relaxed text-limestone">{ticket.rules}</p>
          </div>
        )}
      </div>
    </div>
  );
}