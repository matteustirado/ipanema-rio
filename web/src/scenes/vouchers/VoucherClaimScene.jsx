import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  Calendar,
  Check,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import { useMyVouchers, useSiteData } from '../../hooks/useSiteQueries';
import { useCouponClaim } from '../../hooks/useSiteMutations';
import { useRioClock } from '../../hooks/useRioClock';
import { useUiStore } from '../../store/useUiStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useCopy, useLocale } from '../../i18n/useTranslation';
import { VOUCHER_COPY } from './voucherCopy';
import {
  buildTicketKey,
  filterVisibleAccountVouchers,
  getCampaignsForDay,
  getUpcomingVoucherDays,
  normalizeCampaign,
  normalizeIssuedVoucher,
} from './voucherUtils';
import { VoucherTicketPanel } from './VoucherTicketPanel';

export function VoucherClaimScene({ onClose }) {
  const preselectedCampaignId = useUiStore((state) => state.selectedCampaignId);
  const closeVoucherView = useUiStore((state) => state.closeVoucherView);
  const user = useAuthStore((state) => state.user);
  const addIssuedVoucher = useAuthStore((state) => state.addIssuedVoucher);

  const rioClock = useRioClock();
  const { locale } = useLocale();
  const copy = useCopy(VOUCHER_COPY);
  const prefersReducedMotion = useReducedMotion();

  const {
    data: siteData,
    isLoading: siteLoading,
    isError: siteError,
    refetch: refetchSite,
  } = useSiteData();
  const { data: remoteVouchers } = useMyVouchers(Boolean(user));
  const { mutateAsync: claimVoucherApi, isPending: isApiPending } = useCouponClaim();

  const upcomingDays = useMemo(
    () => getUpcomingVoucherDays(rioClock.dateKey, 7, locale),
    [rioClock.dateKey, locale]
  );

  const campaigns = useMemo(() => {
    const raw = Array.isArray(siteData?.activeCoupons) ? siteData.activeCoupons : [];
    return raw.map((item) => normalizeCampaign(item, locale)).filter(Boolean);
  }, [siteData?.activeCoupons, locale]);

  const issuedTicketsMap = useMemo(() => {
    const rawList = Array.isArray(remoteVouchers?.items)
      ? remoteVouchers.items
      : Array.isArray(remoteVouchers)
        ? remoteVouchers
        : Array.isArray(user?.vouchers)
          ? user.vouchers
          : [];

    const visibleList = filterVisibleAccountVouchers(
      rawList,
      rioClock.dateKey,
      locale
    );
    const map = {};
    visibleList.forEach((ticket) => {
      map[ticket.ticketKey] = ticket;
    });
    return map;
  }, [remoteVouchers, user?.vouchers, rioClock.dateKey, locale]);

  const dayTabRefs = useRef({});
  const preselectHandledRef = useRef(null);

  const [selectedDayKey, setSelectedDayKey] = useState(() => upcomingDays[0]?.key || '');
  const [pendingCampaignId, setPendingCampaignId] = useState(null);
  const [activeTicketKey, setActiveTicketKey] = useState(null);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!upcomingDays.some((day) => day.key === selectedDayKey)) {
      setSelectedDayKey(upcomingDays[0]?.key || '');
    }
  }, [upcomingDays, selectedDayKey]);

  const selectedDay = useMemo(
    () => upcomingDays.find((day) => day.key === selectedDayKey) ?? upcomingDays[0],
    [upcomingDays, selectedDayKey]
  );

  const dayCampaigns = useMemo(
    () => getCampaignsForDay(campaigns, selectedDay),
    [campaigns, selectedDay]
  );

  const pendingCampaign = useMemo(
    () => dayCampaigns.find((item) => item.id === pendingCampaignId) ?? null,
    [dayCampaigns, pendingCampaignId]
  );

  useEffect(() => {
    if (!preselectedCampaignId || campaigns.length === 0) return;
    if (preselectHandledRef.current === preselectedCampaignId) return;

    const matched = campaigns.find((item) => item.id === preselectedCampaignId);
    if (!matched) return;

    preselectHandledRef.current = preselectedCampaignId;

    const firstValidDay =
      upcomingDays.find((day) => getCampaignsForDay([matched], day).length > 0) ??
      upcomingDays[0];

    if (firstValidDay) {
      setSelectedDayKey(firstValidDay.key);
      const existingKey = buildTicketKey(firstValidDay.key, matched.id);
      if (issuedTicketsMap[existingKey]) {
        setPendingCampaignId(null);
        setActiveTicketKey(existingKey);
      } else {
        setActiveTicketKey(null);
        setPendingCampaignId(matched.id);
      }
    }
  }, [preselectedCampaignId, campaigns, upcomingDays, issuedTicketsMap]);

  const activeTicket = activeTicketKey
    ? issuedTicketsMap[activeTicketKey] ?? null
    : null;

  const dayIssuedTickets = useMemo(() => {
    if (!selectedDay) return [];
    return Object.values(issuedTicketsMap).filter(
      (ticket) => ticket.eventDateKey === selectedDay.key
    );
  }, [issuedTicketsMap, selectedDay]);

  const issuedDayKeys = useMemo(() => {
    const keys = new Set();
    Object.values(issuedTicketsMap).forEach((ticket) => {
      if (ticket?.eventDateKey) keys.add(ticket.eventDateKey);
    });
    return keys;
  }, [issuedTicketsMap]);

  const handleCloseScene = () => {
    if (onClose) {
      onClose();
      return;
    }
    closeVoucherView();
  };

  const handleSelectDay = (dayKey) => {
    setSelectedDayKey(dayKey);
    setPendingCampaignId(null);
    setSubmitError('');
  };

  const handleDayKeyDown = (event, currentIndex) => {
    let nextIndex = null;

    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % upcomingDays.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + upcomingDays.length) % upcomingDays.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = upcomingDays.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    const targetDay = upcomingDays[nextIndex];
    if (!targetDay) return;

    handleSelectDay(targetDay.key);
    dayTabRefs.current[targetDay.key]?.focus();
  };

  const handleSelectCampaign = (campaign) => {
    if (!selectedDay) return;
    setSubmitError('');

    const ticketKey = buildTicketKey(selectedDay.key, campaign.id);
    if (issuedTicketsMap[ticketKey]) {
      setPendingCampaignId(null);
      setActiveTicketKey(ticketKey);
      return;
    }

    setActiveTicketKey(null);
    setPendingCampaignId(campaign.id);
  };

  const handleConfirmVoucher = async () => {
    if (!pendingCampaign || !selectedDay || !user || isApiPending) return;
    setSubmitError('');

    const ticketKey = buildTicketKey(selectedDay.key, pendingCampaign.id);

    try {
      const response = await claimVoucherApi({
        campaignId: pendingCampaign.id,
        eventDate: selectedDay.key,
      });

      const rawTicket = response?.voucher ?? response;
      const mergedTicket = normalizeIssuedVoucher(
        {
          ticketKey,
          campaignId: pendingCampaign.id,
          shortTitle: pendingCampaign.shortTitle,
          title: pendingCampaign.title,
          badge: pendingCampaign.badge,
          discountLabel: pendingCampaign.discountLabel,
          rules: pendingCampaign.rules,
          visitorName: user.fullName || user.username,
          username: user.username,
          eventDateKey: selectedDay.key,
          eventDateLabel: selectedDay.fullLabel,
          ...rawTicket,
        },
        locale
      );

      if (mergedTicket) {
        addIssuedVoucher(mergedTicket);
        setPendingCampaignId(null);
        setActiveTicketKey(mergedTicket.ticketKey);
      }
    } catch (err) {
      const code = err?.code;
      setSubmitError(
        copy.errors[code] ||
          (locale === 'pt' && err?.message ? err.message : copy.errors.DEFAULT)
      );
    }
  };

  return (
    <div className="flex h-full w-full flex-col justify-between gap-3 py-0.5 lg:justify-center lg:gap-7 lg:py-0">
      <header className="flex shrink-0 items-end justify-between gap-3 border-b border-alabaster/12 pb-2.5 lg:pb-5">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.2em] text-gold-soft uppercase sm:text-[11px]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{copy.eyebrow}</span>
          </p>
          <h2 className="mt-1 truncate font-editorial text-2xl font-normal leading-tight text-alabaster-bright min-[390px]:text-[1.65rem] sm:text-3xl lg:mt-2 lg:text-[2.75rem]">
            {copy.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={handleCloseScene}
          aria-label={copy.closeAria}
          className="button-glass h-9 min-h-0 shrink-0 gap-1.5 px-2.5 py-0 text-[10px] uppercase sm:h-10 sm:px-3.5 sm:text-[11px]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden min-[390px]:inline">{copy.closeLabel}</span>
        </button>
      </header>

      <div className="relative flex min-h-0 flex-1 flex-col lg:grid lg:max-h-124 lg:grid-cols-12 lg:items-stretch lg:gap-10 xl:gap-12">
        <div
          className={`flex min-h-0 flex-1 flex-col justify-between gap-3.5 lg:col-span-6 lg:justify-start lg:gap-4 ${
            activeTicket ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="shrink-0 space-y-3">
            <p className="text-xs leading-relaxed text-limestone lg:text-sm">
              {copy.subtitle}
            </p>

            <div
              role="tablist"
              aria-label={copy.dayTabsAria}
              className="grid grid-cols-7 gap-1.5"
            >
              {upcomingDays.map((day, index) => {
                const isSelected = day.key === selectedDay?.key;
                const hasDayTicket = issuedDayKeys.has(day.key);

                return (
                  <button
                    key={day.key}
                    ref={(el) => {
                      dayTabRefs.current[day.key] = el;
                    }}
                    type="button"
                    role="tab"
                    tabIndex={isSelected ? 0 : -1}
                    aria-selected={isSelected}
                    onClick={() => handleSelectDay(day.key)}
                    onKeyDown={(event) => handleDayKeyDown(event, index)}
                    className={`relative flex min-h-14 flex-col items-center justify-center border px-1 py-2 backdrop-blur-sm transition-colors sm:min-h-15 cursor-pointer ${
                      isSelected
                        ? 'border-gold-soft bg-emerald-elevated/85 text-alabaster-bright'
                        : 'border-alabaster/14 bg-[#07110D]/55 text-[#9C9689] hover:border-gold-accent/50 hover:text-alabaster'
                    }`}
                  >
                    <span
                      className={`text-[9px] tracking-[0.08em] uppercase sm:text-[9.5px] ${
                        isSelected ? 'text-gold-soft' : 'text-stone'
                      }`}
                    >
                      {day.weekdayShort}
                    </span>
                    <span className="mt-0.5 font-editorial text-lg leading-none tabular-nums sm:text-xl">
                      {day.dayNumber}
                    </span>
                    <span className="mt-1 flex h-1.5 items-center gap-1" aria-hidden="true">
                      {day.isToday && (
                        <span className="h-1 w-1 rounded-full bg-gold-soft" />
                      )}
                      {hasDayTicket && (
                        <span className="h-1 w-1 rounded-full bg-[#6BD0A2]" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-2.5 lg:gap-3">
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-alabaster/10 pb-2">
              <p className="inline-flex min-w-0 items-center gap-1.5 text-[10px] font-medium tracking-[0.18em] text-gold-soft uppercase">
                <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{copy.eventsOf(selectedDay?.fullLabel)}</span>
              </p>
              <span className="shrink-0 text-[10px] text-stone tabular-nums">
                {dayCampaigns.length}{' '}
                {dayCampaigns.length === 1 ? copy.optionSingular : copy.optionPlural}
              </span>
            </div>

            {siteLoading && campaigns.length === 0 ? (
              <div className="grid flex-1 grid-cols-2 gap-2.5">
                {[0, 1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="min-h-24 animate-pulse border border-alabaster/10 bg-emerald-elevated/45"
                  />
                ))}
              </div>
            ) : siteError && campaigns.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center border border-alabaster/12 bg-[#07110D]/45 p-6 text-center">
                <AlertCircle className="h-6 w-6 text-danger-soft" aria-hidden="true" />
                <p className="mt-2 text-xs text-[#E7E1D6]">{copy.loadError}</p>
                <button
                  type="button"
                  onClick={() => refetchSite()}
                  className="button-glass mt-3 h-9 min-h-0 gap-1.5 px-3.5 py-0 text-[10.5px] uppercase"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.retryLabel}</span>
                </button>
              </div>
            ) : dayCampaigns.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center border border-alabaster/12 bg-[#07110D]/40 p-6 text-center">
                <Ticket className="h-6 w-6 text-stone" aria-hidden="true" />
                <p className="mt-2 text-xs text-[#A7A092]">{copy.emptyEvents}</p>
              </div>
            ) : (
              <div
                className={`no-scrollbar grid min-h-0 flex-1 grid-cols-2 gap-2.5 overflow-y-auto overscroll-contain lg:flex-none lg:overflow-visible ${
                  dayCampaigns.length <= 4 ? 'auto-rows-fr content-stretch' : 'content-start'
                }`}
              >
                {dayCampaigns.map((campaign) => {
                  const ticketKey = buildTicketKey(selectedDay.key, campaign.id);
                  const isIssued = Boolean(issuedTicketsMap[ticketKey]);
                  const isViewing = activeTicketKey === ticketKey;
                  const isSelectedPending = pendingCampaign?.id === campaign.id && !isIssued;

                  return (
                    <button
                      key={campaign.id}
                      type="button"
                      aria-pressed={isViewing || isSelectedPending}
                      onClick={() => handleSelectCampaign(campaign)}
                      className={`group flex min-h-22 max-h-36 flex-col justify-between border p-3.5 text-left backdrop-blur-sm transition-colors sm:p-4 lg:max-h-none lg:min-h-24 cursor-pointer ${
                        isViewing || isSelectedPending
                          ? 'border-gold-soft border-t-2 border-t-gold-soft bg-[#162D24]/85'
                          : isIssued
                            ? 'border-gold-accent/55 bg-[#0F221B]/72 hover:border-gold-soft'
                            : 'border-alabaster/16 bg-[#07120E]/58 hover:border-gold-accent/65 hover:bg-[#0D1E18]/78'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="truncate text-[9.5px] font-medium tracking-[0.14em] text-gold-accent uppercase">
                          {campaign.badge}
                        </span>
                        {isIssued ? (
                          <span className="inline-flex shrink-0 items-center gap-1 text-[9px] font-medium text-gold-soft uppercase">
                            <Check className="h-3 w-3" aria-hidden="true" />
                            <span>{copy.issuedBadge}</span>
                          </span>
                        ) : (
                          isSelectedPending && (
                            <span className="inline-flex shrink-0 items-center gap-1 text-[9px] font-medium text-gold-soft uppercase">
                              <span className="h-1.5 w-1.5 rounded-full bg-gold-soft" />
                              <span>{copy.selectedBadge}</span>
                            </span>
                          )
                        )}
                      </div>

                      <div className="mt-2 min-w-0">
                        <p className="font-editorial text-lg leading-tight text-alabaster-bright transition-colors group-hover:text-gold-soft min-[390px]:text-xl">
                          {campaign.shortTitle || campaign.discountLabel}
                        </p>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#9C9689] lg:line-clamp-1">
                          {campaign.miniSubtitle || campaign.title}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {pendingCampaign ? (
            <div className="shrink-0 space-y-2 border-t border-alabaster/12 pt-3">
              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 border border-danger-soft/35 bg-[#2A1412]/70 px-3 py-2 text-xs text-danger-soft"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              <button
                type="button"
                disabled={isApiPending}
                onClick={handleConfirmVoucher}
                className="btn-gold h-11 min-h-0 w-full justify-center py-0 text-xs"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isApiPending ? copy.confirming : copy.confirm}</span>
              </button>
            </div>
          ) : (
            <div className="shrink-0 border-t border-alabaster/10 pt-2.5 lg:hidden">
              {dayIssuedTickets.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <p className="text-[9.5px] font-medium tracking-[0.18em] text-gold-soft uppercase">
                    {copy.mobileIssuedLabel}
                  </p>
                  <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
                    {dayIssuedTickets.map((ticket) => (
                      <button
                        key={ticket.ticketKey}
                        type="button"
                        onClick={() => setActiveTicketKey(ticket.ticketKey)}
                        className="button-glass h-9 min-h-0 shrink-0 gap-1.5 px-3 py-0 text-[10px] uppercase whitespace-nowrap"
                      >
                        <Ticket className="h-3.5 w-3.5 text-gold-soft" aria-hidden="true" />
                        <span>
                          {copy.reopenPrefix}: {ticket.shortTitle}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="flex items-start gap-2 text-[11px] leading-snug text-[#9C9689]">
                  <ShieldCheck
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-accent/85"
                    aria-hidden="true"
                  />
                  <span>{copy.mobileFooterNote}</span>
                </p>
              )}
            </div>
          )}
        </div>

        <div className="hidden h-full min-w-0 lg:col-span-6 lg:flex lg:flex-col lg:border-l lg:border-alabaster/10 lg:pl-10 xl:pl-12">
          <AnimatePresence mode="wait">
            {activeTicket ? (
              <motion.div
                key={activeTicket.ticketKey}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 14 }}
                animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 10 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="h-full w-full"
              >
                <VoucherTicketPanel
                  ticket={activeTicket}
                  onClose={() => setActiveTicketKey(null)}
                />
              </motion.div>
            ) : (
              <motion.div
                key="ticket-empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex h-full flex-col items-center justify-center p-6 text-center"
              >
                <Ticket className="h-7 w-7 text-gold-accent/75" aria-hidden="true" />
                <p className="mt-3.5 font-editorial text-2xl text-alabaster-bright">
                  {pendingCampaign
                    ? pendingCampaign.discountLabel || pendingCampaign.title
                    : copy.emptyTicketTitle}
                </p>
                <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#9C9689]">
                  {pendingCampaign
                    ? copy.readyTicketSubtitle
                    : copy.emptyTicketSubtitle}
                </p>

                {!pendingCampaign && dayIssuedTickets.length > 0 && (
                  <div className="mt-6 flex flex-wrap justify-center gap-2">
                    {dayIssuedTickets.map((ticket) => (
                      <button
                        key={ticket.ticketKey}
                        type="button"
                        onClick={() => setActiveTicketKey(ticket.ticketKey)}
                        className="button-glass min-h-9 px-3.5 text-[10px] uppercase"
                      >
                        <span>
                          {copy.reopenPrefix}: {ticket.shortTitle}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {activeTicket && (
            <motion.div
              key={`mobile-ticket-${activeTicket.ticketKey}`}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="flex min-h-0 flex-1 flex-col lg:hidden"
            >
              <VoucherTicketPanel
                ticket={activeTicket}
                onClose={() => setActiveTicketKey(null)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}