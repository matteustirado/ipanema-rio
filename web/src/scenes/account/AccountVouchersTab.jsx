import { useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  Copy,
  RefreshCw,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { copyTextToClipboard } from '../../utils/clipboard';
import { formatEventDateKey } from '../vouchers/voucherUtils';

export function AccountVouchersTab({
  vouchers,
  isLoading,
  isError,
  onRetry,
  locale,
  copy,
  onOpenClaimView,
}) {
  const [copiedCode, setCopiedCode] = useState('');

  const handleCopyCode = async (code) => {
    const ok = await copyTextToClipboard(code);
    if (!ok) return;
    setCopiedCode(code);
    window.setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? '' : prev));
    }, 2200);
  };

  return (
    <div className="space-y-4 pb-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl text-xs leading-relaxed text-limestone">
          {copy.vouchers.headerNote}
        </p>

        <button
          type="button"
          onClick={onOpenClaimView}
          className="btn-gold h-9.5 min-h-0 shrink-0 justify-center px-4 py-0 text-[11px]"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy.vouchers.claimNewBtn}</span>
        </button>
      </div>

      {isLoading && vouchers.length === 0 ? (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {[0, 1].map((item) => (
            <div
              key={item}
              className="h-44 animate-pulse border border-alabaster/12 bg-[#0A1914]/55"
            />
          ))}
        </div>
      ) : isError && vouchers.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-alabaster/14 bg-[#07120E]/55 px-6 py-10 text-center">
          <AlertCircle className="h-6 w-6 text-danger-soft" aria-hidden="true" />
          <p className="mt-3 text-xs text-[#E7E1D6]">{copy.vouchers.errorTitle}</p>
          <button
            type="button"
            onClick={onRetry}
            className="button-glass mt-4 h-9 min-h-0 gap-1.5 px-3.5 py-0 text-[10.5px] uppercase"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.vouchers.retryLabel}</span>
          </button>
        </div>
      ) : vouchers.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-dashed border-gold-accent/35 bg-[#07120E]/50 px-6 py-10 text-center">
          <Ticket className="h-7 w-7 text-gold-accent/70" aria-hidden="true" />
          <p className="mt-3 font-editorial text-2xl text-alabaster-bright">
            {copy.vouchers.emptyTitle}
          </p>
          <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#9C9689]">
            {copy.vouchers.emptySubtitle}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {vouchers.map((ticket) => {
            const status = ticket.status === 'used' ? 'used' : 'active';
            const isCopied = copiedCode === ticket.code;
            const displayDate =
              formatEventDateKey(ticket.eventDateKey, locale) ||
              ticket.eventDateLabel;

            return (
              <article
                key={ticket.code}
                className={`flex flex-col justify-between gap-3.5 border border-dashed p-4 backdrop-blur-sm ${
                  status === 'active'
                    ? 'border-gold-accent/55 bg-[#07130F]/78'
                    : 'border-alabaster/18 bg-[#07110D]/55 opacity-75'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[9.5px] font-medium tracking-[0.16em] text-gold-soft uppercase">
                      {ticket.shortTitle || ticket.badge}
                    </span>
                    <span
                      className={`border px-2 py-0.5 text-[9px] font-medium tracking-[0.12em] uppercase ${
                        status === 'active'
                          ? 'border-[#6BD0A2]/45 bg-[#6BD0A2]/10 text-[#6BD0A2]'
                          : 'border-gold-accent/35 bg-gold-accent/10 text-gold-soft'
                      }`}
                    >
                      {copy.vouchers.statusLabels[status]}
                    </span>
                  </div>

                  <h3 className="font-editorial text-xl leading-snug text-alabaster-bright">
                    {ticket.discountLabel || ticket.title}
                  </h3>

                  <p className="inline-flex items-center gap-1.5 text-[11px] text-[#C8C1B4] tabular-nums">
                    <Calendar
                      className="h-3.5 w-3.5 text-gold-accent"
                      aria-hidden="true"
                    />
                    <span>
                      {copy.vouchers.validDateLabel}:{' '}
                      <strong className="font-medium text-gold-soft">
                        {displayDate}
                      </strong>
                    </span>
                  </p>
                </div>

                <div className="space-y-2 border-t border-dashed border-gold-accent/30 pt-3">
                  <button
                    type="button"
                    onClick={() => handleCopyCode(ticket.code)}
                    aria-label={copy.vouchers.copyAria(ticket.code)}
                    className={`flex w-full items-center justify-between gap-2 border border-dashed px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      isCopied
                        ? 'border-gold-soft bg-[#173026]/90'
                        : 'border-gold-accent/45 bg-emerald-canvas/70 hover:border-gold-soft'
                    }`}
                  >
                    <code className="truncate font-mono text-sm font-semibold tracking-[0.14em] text-gold-soft tabular-nums">
                      {ticket.code}
                    </code>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-medium tracking-widest text-alabaster-bright uppercase">
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-gold-soft" aria-hidden="true" />
                          <span className="text-gold-soft">{copy.vouchers.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-gold-accent" aria-hidden="true" />
                          <span>{copy.vouchers.copy}</span>
                        </>
                      )}
                    </span>
                  </button>

                  {ticket.rules && (
                    <p className="line-clamp-2 text-[10.5px] leading-relaxed text-[#9C9689]">
                      {ticket.rules}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}