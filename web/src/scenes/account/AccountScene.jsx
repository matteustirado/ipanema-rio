import { useMemo, useState } from 'react';
import { LogOut, UserCog, X } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useUiStore } from '../../store/useUiStore';
import { useMyVouchers } from '../../hooks/useSiteQueries';
import { useRioClock } from '../../hooks/useRioClock';
import { useCopy, useLocale } from '../../i18n/useTranslation';
import { filterVisibleAccountVouchers } from '../vouchers/voucherUtils';
import { ACCOUNT_COPY } from './accountCopy';
import { AccountProfileTab } from './AccountProfileTab';
import { AccountCriticalTab } from './AccountCriticalTab';
import { AccountVouchersTab } from './AccountVouchersTab';

const TAB_IDS = ['profile', 'critical', 'vouchers'];

function getUserInitials(name = '', username = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return String(username || 'IP').slice(0, 2).toUpperCase();
}

export function AccountScene({ onClose }) {
  const { locale } = useLocale();
  const copy = useCopy(ACCOUNT_COPY);
  const rioClock = useRioClock();

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const closeAccountView = useUiStore((state) => state.closeAccountView);
  const openVoucherView = useUiStore((state) => state.openVoucherView);

  const [activeTab, setActiveTab] = useState('profile');

  const {
    data: remoteVouchers,
    isLoading: vouchersLoading,
    isError: vouchersError,
    refetch: refetchVouchers,
  } = useMyVouchers(Boolean(user));

  const visibleVouchers = useMemo(() => {
    const rawList = Array.isArray(remoteVouchers?.items)
      ? remoteVouchers.items
      : Array.isArray(remoteVouchers?.vouchers)
        ? remoteVouchers.vouchers
        : Array.isArray(remoteVouchers)
          ? remoteVouchers
          : Array.isArray(user?.vouchers)
            ? user.vouchers
            : [];

    return filterVisibleAccountVouchers(rawList, rioClock.dateKey, locale);
  }, [remoteVouchers, user?.vouchers, rioClock.dateKey, locale]);

  const autoBenefits = useMemo(
    () => (Array.isArray(remoteVouchers?.autoBenefits) ? remoteVouchers.autoBenefits : []),
    [remoteVouchers?.autoBenefits]
  );

  const totalBenefitsCount = visibleVouchers.length + autoBenefits.length;

  if (!user) return null;

  const initials = getUserInitials(user.fullName, user.username);

  const handleClose = () => {
    if (onClose) {
      onClose();
      return;
    }
    closeAccountView();
  };

  const handleLogout = () => {
    logout();
    handleClose();
  };

  return (
    <div className="flex h-full w-full flex-col justify-between gap-3 py-0.5 lg:justify-center lg:gap-7 lg:py-0">
      <header className="flex shrink-0 items-end justify-between gap-3 border-b border-alabaster/12 pb-2.5 lg:pb-5">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.2em] text-gold-soft uppercase sm:text-[11px]">
            <UserCog className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{copy.eyebrow}</span>
          </p>
          <h2 className="mt-1 truncate font-editorial text-2xl font-normal leading-tight text-alabaster-bright min-[390px]:text-[1.65rem] sm:text-3xl lg:mt-2 lg:text-[2.65rem]">
            {user.fullName}
          </h2>
        </div>

        <button
          type="button"
          onClick={handleClose}
          aria-label={copy.closeAria}
          className="button-glass h-9 min-h-0 shrink-0 gap-1.5 px-2.5 py-0 text-[10px] uppercase sm:h-10 sm:px-3.5 sm:text-[11px]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden min-[390px]:inline">{copy.closeLabel}</span>
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:grid lg:max-h-124 lg:grid-cols-12 lg:items-stretch lg:gap-10 xl:gap-12">
        <div
          role="tablist"
          aria-label={copy.tabsAria}
          className="grid shrink-0 grid-cols-3 border-b border-alabaster/12 lg:hidden"
        >
          {TAB_IDS.map((tabId) => {
            const isSelected = activeTab === tabId;
            return (
              <button
                key={tabId}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tabId)}
                className={`relative flex w-full items-center justify-center gap-1.5 py-2.5 text-center text-[11px] tracking-widest uppercase transition-colors cursor-pointer ${
                  isSelected ? 'font-medium text-alabaster-bright' : 'text-stone'
                }`}
              >
                <span>{copy.tabs[tabId].mobileLabel}</span>
                {tabId === 'vouchers' && totalBenefitsCount > 0 && (
                  <span className="text-[10px] text-gold-soft tabular-nums">
                    ({totalBenefitsCount})
                  </span>
                )}
                {isSelected && (
                  <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gold-soft" />
                )}
              </button>
            );
          })}
        </div>

        <aside className="hidden flex-col justify-between lg:col-span-4 lg:flex">
          <div className="space-y-6">
            <div className="border-l-2 border-gold-accent/70 bg-gold-accent/6 px-4 py-3">
              <p className="text-[10px] font-medium tracking-[0.18em] text-gold-accent uppercase">
                {copy.receptionIdLabel}
              </p>
              <p className="mt-1 font-editorial text-2xl text-alabaster-bright">
                @{user.username}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#A7A092]">
                {copy.receptionIdNote}
              </p>
            </div>

            <div
              role="tablist"
              aria-label={copy.tabsAria}
              className="space-y-1.5 border-l border-alabaster/15"
            >
              {TAB_IDS.map((tabId) => {
                const isSelected = activeTab === tabId;
                return (
                  <button
                    key={tabId}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveTab(tabId)}
                    className={`relative block w-full py-2.5 pl-5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'text-alabaster-bright'
                        : 'text-stone hover:text-[#D7D1C5]'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute inset-y-0 -left-px w-0.5 bg-gold-soft" />
                    )}
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-editorial text-2xl leading-tight">
                        {copy.tabs[tabId].label}
                      </span>
                      {tabId === 'vouchers' && totalBenefitsCount > 0 && (
                        <span className="text-xs text-gold-soft tabular-nums">
                          {totalBenefitsCount}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] text-stone">
                      {copy.tabs[tabId].subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-alabaster/12 pt-4">
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 text-xs tracking-[0.12em] text-danger-soft uppercase transition-colors hover:text-alabaster-bright cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.logoutBtn}</span>
            </button>
          </div>
        </aside>

        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain pt-4 lg:col-span-8 lg:border-l lg:border-alabaster/10 lg:pt-0 lg:pl-10 xl:pl-12">
          {activeTab === 'profile' && (
            <AccountProfileTab
              user={user}
              initials={initials}
              locale={locale}
              copy={copy}
              onLogout={handleLogout}
            />
          )}

          {activeTab === 'critical' && (
            <AccountCriticalTab
              user={user}
              locale={locale}
              copy={copy}
              onAccountDeleted={handleClose}
            />
          )}

          {activeTab === 'vouchers' && (
            <AccountVouchersTab
              vouchers={visibleVouchers}
              autoBenefits={autoBenefits}
              username={user.username}
              isLoading={vouchersLoading}
              isError={vouchersError}
              onRetry={() => refetchVouchers()}
              locale={locale}
              copy={copy}
              onOpenClaimView={() => openVoucherView()}
            />
          )}
        </div>
      </div>
    </div>
  );
}
