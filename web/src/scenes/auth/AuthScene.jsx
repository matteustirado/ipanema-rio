import { useEffect, useState } from 'react';
import { ShieldCheck, Ticket, UserCheck, X } from 'lucide-react';
import { useUiStore } from '../../store/useUiStore';
import { useCopy, useLocale } from '../../i18n/useTranslation';
import { AUTH_COPY } from './authCopy';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';

export function AuthScene({ onClose }) {
  const { locale } = useLocale();
  const copy = useCopy(AUTH_COPY);

  const authModeInitial = useUiStore((state) => state.authMode);
  const authReturnIntent = useUiStore((state) => state.authReturnIntent);
  const closeAuthView = useUiStore((state) => state.closeAuthView);
  const openVoucherView = useUiStore((state) => state.openVoucherView);
  const openAccountView = useUiStore((state) => state.openAccountView);

  const [mode, setMode] = useState(authModeInitial || 'login');

  useEffect(() => {
    setMode(authModeInitial || 'login');
  }, [authModeInitial]);

  const handleClose = () => {
    if (onClose) {
      onClose();
      return;
    }
    closeAuthView();
  };

  const handleCompleteAuth = () => {
    const intent = authReturnIntent;
    closeAuthView();

    if (intent?.type === 'voucher') {
      openVoucherView(intent.campaignId ?? null);
      return;
    }
    if (intent?.type === 'account') {
      openAccountView();
    }
  };

  const currentTitle = mode === 'login' ? copy.loginTitle : copy.registerTitle;

  return (
    <div className="flex h-full w-full flex-col justify-between gap-3 py-0.5 lg:justify-center lg:gap-7 lg:py-0">
      <header className="flex shrink-0 items-end justify-between gap-3 border-b border-alabaster/12 pb-2.5 lg:pb-5">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.2em] text-gold-soft uppercase sm:text-[11px]">
            <UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{copy.eyebrow}</span>
          </p>
          <h2 className="mt-1 truncate font-editorial text-2xl font-normal leading-tight text-alabaster-bright min-[390px]:text-[1.65rem] sm:text-3xl lg:mt-2 lg:text-[2.7rem]">
            {currentTitle}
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

      <div className="flex min-h-0 flex-1 flex-col lg:grid lg:max-h-122 lg:grid-cols-12 lg:items-stretch lg:gap-10 xl:gap-12">
        <div className="shrink-0 lg:hidden">
          {authReturnIntent?.type === 'voucher' && (
            <div className="mb-2.5 flex items-center gap-2 border-l-2 border-gold-soft bg-gold-accent/8 px-3 py-2 text-[11px] leading-snug text-[#EAE4D8]">
              <Ticket className="h-3.5 w-3.5 shrink-0 text-gold-soft" aria-hidden="true" />
              <span>{copy.voucherGateBanner}</span>
            </div>
          )}

          <div
            role="tablist"
            aria-label={copy.tabsAria}
            className="grid w-full grid-cols-2 border-b border-alabaster/12"
          >
            {[
              { id: 'login', label: copy.tabLogin },
              { id: 'register', label: copy.tabRegister },
            ].map((tab) => {
              const isSelected = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setMode(tab.id)}
                  className={`relative flex w-full items-center justify-center py-2.5 text-center text-xs tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                    isSelected ? 'font-medium text-alabaster-bright' : 'text-stone'
                  }`}
                >
                  <span>{tab.label}</span>
                  {isSelected && (
                    <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gold-soft" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="hidden flex-col justify-between lg:col-span-5 lg:flex">
          <div className="space-y-6">
            {authReturnIntent?.type === 'voucher' && (
              <div className="flex items-start gap-2.5 border-l-2 border-gold-soft bg-gold-accent/8 px-3.5 py-2.5 text-xs leading-relaxed text-[#EAE4D8]">
                <Ticket className="mt-0.5 h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
                <span>{copy.voucherGateBanner}</span>
              </div>
            )}

            <p className="text-sm leading-relaxed text-[#C8C1B4]">{copy.subtitle}</p>

            <div
              role="tablist"
              aria-label={copy.tabsAria}
              className="space-y-1.5 border-l border-alabaster/15"
            >
              {[
                { id: 'login', label: copy.tabLogin },
                { id: 'register', label: copy.tabRegister },
              ].map((tab) => {
                const isSelected = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setMode(tab.id)}
                    className={`relative block w-full py-2 pl-5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'text-alabaster-bright'
                        : 'text-stone hover:text-[#D7D1C5]'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute inset-y-0 -left-px w-0.5 bg-gold-soft" />
                    )}
                    <span className="font-editorial text-2xl leading-tight">
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5 border-t border-alabaster/12 pt-5">
            {copy.benefits.map((item) => (
              <div key={item.title} className="flex items-start gap-2.5">
                <ShieldCheck
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-accent"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#F5F0E6]">{item.title}</p>
                  <p className="text-[11px] leading-snug text-[#9C9689]">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col justify-between pt-3.5 lg:col-span-7 lg:justify-center lg:border-l lg:border-alabaster/10 lg:pt-0 lg:pl-10 xl:pl-12">
          {mode === 'login' ? (
            <LoginForm
              locale={locale}
              copy={copy}
              onSuccess={handleCompleteAuth}
              onSwitchToRegister={() => setMode('register')}
            />
          ) : (
            <RegisterForm
              locale={locale}
              copy={copy}
              onSuccess={handleCompleteAuth}
            />
          )}
        </div>
      </div>
    </div>
  );
}