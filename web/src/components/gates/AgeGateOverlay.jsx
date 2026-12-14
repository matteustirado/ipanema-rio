import { useEffect, useState } from 'react';
import { useCopy } from '../../i18n/useTranslation';
import { LanguageSwitcher } from '../layout/LanguageSwitcher';
import {
  hasVerifiedAgeCookie,
  setVerifiedAgeCookie,
} from '../../utils/ageGateCookie';
import {
  AGE_GATE_COPY,
  AGE_GATE_WALLPAPER,
  REDIRECT_UNDERAGE_URL,
} from './ageGateCopy';
import { PrivacyPolicyModal } from './PrivacyPolicyModal';

export function AgeGateOverlay() {
  const copy = useCopy(AGE_GATE_COPY);
  const [isVerified, setIsVerified] = useState(() => hasVerifiedAgeCookie());
  const [isLeaving, setIsLeaving] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  useEffect(() => {
    if (isVerified) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isVerified]);

  if (isVerified) {
    return null;
  }

  const handleConfirm = () => {
    setVerifiedAgeCookie();
    setIsLeaving(true);
    window.setTimeout(() => {
      setIsVerified(true);
    }, 180);
  };

  const handleDeny = () => {
    window.location.replace(REDIRECT_UNDERAGE_URL);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.dialogLabel}
      aria-labelledby="age-gate-title"
      aria-describedby="age-gate-desc"
      className={`fixed inset-0 z-100 flex h-dvh w-full flex-col justify-between overflow-hidden bg-emerald-canvas px-5 transition-opacity duration-200 sm:px-8 lg:px-12 ${
        isLeaving ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        paddingTop: 'calc(1.25rem + env(safe-area-inset-top, 0px))',
        paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <img
        src={AGE_GATE_WALLPAPER}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-emerald-canvas/45"
        style={{
          backgroundImage:
            'radial-gradient(70% 58% at 50% 48%, rgba(5, 12, 9, 0.35) 0%, rgba(5, 12, 9, 0.72) 85%)',
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-350 items-center justify-between gap-4">
        <span className="font-editorial text-base tracking-[0.22em] text-alabaster-bright sm:text-lg">
          {copy.brand}
        </span>
        <LanguageSwitcher />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center text-center">
        <h1
          id="age-gate-title"
          className="font-editorial text-balance text-3xl font-normal leading-[1.08] text-alabaster-bright min-[390px]:text-4xl sm:text-5xl"
        >
          {copy.title}
        </h1>

        <p
          id="age-gate-desc"
          className="mt-4 max-w-2xl text-balance text-xs leading-relaxed text-[#E7E1D6] sm:text-sm md:max-w-3xl md:text-[15px]"
        >
          {copy.description}
        </p>

        <div className="mt-8 grid w-full max-w-md grid-cols-2 gap-2.5 sm:gap-3.5">
          <button
            type="button"
            onClick={handleConfirm}
            className="btn-gold flex h-14 min-h-0 w-full flex-col items-center justify-center px-3 py-0 text-center text-[11px] leading-tight sm:text-xs"
          >
            <span>{copy.confirmLine1}</span>
            <span>{copy.confirmLine2}</span>
          </button>

          <button
            type="button"
            onClick={handleDeny}
            className="button-glass flex h-14 min-h-0 w-full flex-col items-center justify-center px-3 py-0 text-center text-[11px] leading-tight uppercase sm:text-xs"
          >
            <span>{copy.denyLine1}</span>
            <span>{copy.denyLine2}</span>
          </button>
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-2xl text-center text-[10.5px] leading-relaxed text-limestone sm:text-[11px]">
        <p>
          {copy.cookiePrefix}
          <button
            type="button"
            onClick={() => setPrivacyOpen(true)}
            className="underline decoration-gold-accent/70 underline-offset-2 text-gold-soft transition-colors hover:text-alabaster-bright cursor-pointer"
          >
            {copy.privacyLinkLabel}
          </button>
          {copy.cookieSuffix}
        </p>
        <p className="mt-0.5">{copy.cookieLine2}</p>
      </div>

      {privacyOpen && (
        <PrivacyPolicyModal onClose={() => setPrivacyOpen(false)} />
      )}
    </div>
  );
}