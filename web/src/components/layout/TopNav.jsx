import { useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, LogIn, LogOut, Menu, User, X } from 'lucide-react';
import { SPACE_IDS } from '../../config/stageActs';
import { useSiteData } from '../../hooks/useSiteQueries';
import { useUiStore } from '../../store/useUiStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useI18n } from '../../i18n/translations';
import { pickLocalized, useCopy } from '../../i18n/useTranslation';
import { LanguageSwitcher } from './LanguageSwitcher';

const NAV_ITEM_IDS = [
  'inicio',
  'precos',
  'espaco',
  'novidades',
  'contato',
  'como-chegar',
];

const TOP_NAV_EXTRA_COPY = {
  pt: {
    loginLabel: 'Login',
    loginAria: 'Acessar sua conta ou criar cadastro',
    accountAria: 'Abrir Minha Conta',
    myAccountLabel: 'Minha Conta',
    logoutLabel: 'Sair',
    rights: (year) => `© ${year} Ipanema Men’s Club. Todos os direitos reservados.`,
    developedPrefix: 'Desenvolvido por',
  },
  en: {
    loginLabel: 'Login',
    loginAria: 'Sign in or create an account',
    accountAria: 'Open My Account',
    myAccountLabel: 'My Account',
    logoutLabel: 'Sign out',
    rights: (year) => `© ${year} Ipanema Men’s Club. All rights reserved.`,
    developedPrefix: 'Developed by',
  },
  es: {
    loginLabel: 'Login',
    loginAria: 'Iniciar sesión o crear cuenta',
    accountAria: 'Abrir Mi Cuenta',
    myAccountLabel: 'Mi Cuenta',
    logoutLabel: 'Salir',
    rights: (year) => `© ${year} Ipanema Men’s Club. Todos los derechos reservados.`,
    developedPrefix: 'Desarrollado por',
  },
};

const DEVELOPER_NAME = 'Mateus Tirado';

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

function getFirstName(name = '', username = '') {
  const first = String(name).trim().split(/\s+/).filter(Boolean)[0];
  return first || `@${username}`;
}

export function TopNav({ activeSection = 'inicio', onSelectNav }) {
  const { locale, dict } = useI18n();
  const extraCopy = useCopy(TOP_NAV_EXTRA_COPY);
  const { data: siteData } = useSiteData();
  const currentYear = new Date().getFullYear();

  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const logout = useAuthStore((state) => state.logout);

  const mobileMenuOpen = useUiStore((state) => state.mobileMenuOpen);
  const toggleMobileMenu = useUiStore((state) => state.toggleMobileMenu);
  const setMobileMenuOpen = useUiStore((state) => state.setMobileMenuOpen);
  const voucherViewOpen = useUiStore((state) => state.voucherViewOpen);
  const authViewOpen = useUiStore((state) => state.authViewOpen);
  const openAuthView = useUiStore((state) => state.openAuthView);
  const accountViewOpen = useUiStore((state) => state.accountViewOpen);
  const openAccountView = useUiStore((state) => state.openAccountView);
  const pricingViewOpen = useUiStore((state) => state.pricingViewOpen);
  const openPricingView = useUiStore((state) => state.openPricingView);
  const closePricingView = useUiStore((state) => state.closePricingView);
  const closeStageSubViews = useUiStore((state) => state.closeStageSubViews);

  const spaceSubchapterLabels = useMemo(() => {
    const spaces = Array.isArray(siteData?.spaces) ? siteData.spaces : [];
    const labels = { ...dict.nav.subchapters };

    spaces.forEach((space) => {
      if (!space?.id || !SPACE_IDS.includes(space.id)) return;
      const dynamicName = pickLocalized(space.shortName, locale, '').trim();
      if (dynamicName) {
        labels[space.id] = dynamicName;
      }
    });

    return labels;
  }, [siteData?.spaces, locale, dict.nav.subchapters]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;

    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };

    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileMenuOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileMenuOpen, setMobileMenuOpen]);

  const handleNavClick = (targetId) => {
    setMobileMenuOpen(false);

    if (targetId === 'precos') {
      if (pricingViewOpen) {
        closePricingView();
      } else {
        closeStageSubViews();
        openPricingView();
      }
      return;
    }

    document.body.style.overflow = '';
    closeStageSubViews();
    onSelectNav?.(targetId);
  };

  const handleOpenLogin = () => {
    setMobileMenuOpen(false);
    openAuthView('login', null);
  };

  const handleOpenAccount = () => {
    setMobileMenuOpen(false);
    openAccountView();
  };

  const handleLogout = () => {
    setMobileMenuOpen(false);
    closeStageSubViews();
    logout();
  };

  const resolvedActiveSection =
    voucherViewOpen || authViewOpen || accountViewOpen
      ? ''
      : pricingViewOpen
        ? 'precos'
        : activeSection;

  const isLoggedIn = Boolean(isAuthenticated && user);
  const firstName = user ? getFirstName(user.fullName, user.username) : '';
  const initials = user ? getUserInitials(user.fullName, user.username) : '';

  return (
    <>
      <header
        className={`pt-safe fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          mobileMenuOpen
            ? 'border-b border-alabaster/10 bg-emerald-canvas/96 backdrop-blur-md'
            : 'bg-linear-to-b from-emerald-canvas/92 via-emerald-canvas/55 to-transparent backdrop-blur-xs'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-350 items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:h-20 lg:gap-6 lg:px-12">
          <button
            type="button"
            onClick={() => handleNavClick('inicio')}
            aria-label="Ipanema Men's Club"
            className="flex min-h-12 items-center gap-2.5 sm:gap-3 shrink-0 cursor-pointer transition-opacity hover:opacity-90"
          >
            <img
              src="/icons/icon-192.png"
              alt=""
              aria-hidden="true"
              className="h-9 w-9 sm:h-10 sm:w-10 lg:h-12 lg:w-12 shrink-0 object-contain"
            />
            <img
              src="/icons/logo-wordmark.png"
              alt="Ipanema Men's Club"
              className="h-9 sm:h-10 lg:h-12 w-auto max-w-40 sm:max-w-50 lg:max-w-60 object-contain"
            />
          </button>

          <nav
            aria-label={dict.nav.ariaMain}
            className="hidden lg:flex items-center gap-7 text-[13px] tracking-wider"
          >
            {NAV_ITEM_IDS.map((id) => {
              const isActive = resolvedActiveSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNavClick(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive ? 'text-alabaster-bright' : 'text-limestone hover:text-alabaster-bright'
                  }`}
                >
                  {dict.nav.items[id]}
                  {isActive && (
                    <motion.span
                      layoutId="top-nav-active-line"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-gold-soft"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {isLoggedIn ? (
              <>
                <button
                  type="button"
                  onClick={toggleMobileMenu}
                  aria-label={mobileMenuOpen ? dict.nav.closeMenu : dict.nav.openMenu}
                  aria-expanded={mobileMenuOpen}
                  className="group inline-flex h-10 max-w-44 items-center gap-2 px-1 text-left sm:h-10.5 sm:max-w-52 sm:gap-2.5 lg:hidden cursor-pointer"
                >
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={firstName}
                      className={`h-8 w-8 shrink-0 rounded-full border object-cover transition-colors ${
                        mobileMenuOpen
                          ? 'border-gold-soft'
                          : 'border-gold-accent/55 group-hover:border-gold-soft'
                      }`}
                    />
                  ) : (
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-[#152E24]/85 text-[10.5px] font-semibold tracking-wider text-gold-soft transition-colors ${
                        mobileMenuOpen
                          ? 'border-gold-soft'
                          : 'border-gold-accent/50 group-hover:border-gold-soft'
                      }`}
                    >
                      {initials}
                    </span>
                  )}
                  <span
                    className={`truncate text-xs font-medium transition-colors sm:text-[13px] ${
                      mobileMenuOpen
                        ? 'text-gold-soft'
                        : 'text-alabaster-bright group-hover:text-gold-soft'
                    }`}
                  >
                    {firstName}
                  </span>
                </button>

                {!accountViewOpen && (
                  <button
                    type="button"
                    onClick={handleOpenAccount}
                    aria-label={extraCopy.accountAria}
                    className="group hidden h-10.5 max-w-48 items-center gap-2.5 px-1 text-left lg:inline-flex cursor-pointer"
                  >
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={firstName}
                        className="h-8 w-8 shrink-0 rounded-full border border-gold-accent/55 object-cover transition-colors group-hover:border-gold-soft"
                      />
                    ) : (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-accent/50 bg-[#152E24]/85 text-[10.5px] font-semibold tracking-wider text-gold-soft transition-colors group-hover:border-gold-soft">
                        {initials}
                      </span>
                    )}
                    <span className="truncate text-[13px] font-medium text-alabaster-bright transition-colors group-hover:text-gold-soft">
                      {firstName}
                    </span>
                  </button>
                )}
              </>
            ) : (
              <>
                {!authViewOpen && (
                  <button
                    type="button"
                    onClick={handleOpenLogin}
                    aria-label={extraCopy.loginAria}
                    className="btn-gold h-10 min-h-0 px-3 py-0 text-[10.5px] tracking-[0.11em] whitespace-nowrap sm:h-10.5 sm:px-4.5 sm:text-[11px] sm:tracking-[0.13em]"
                  >
                    <LogIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{extraCopy.loginLabel}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={toggleMobileMenu}
                  aria-label={mobileMenuOpen ? dict.nav.closeMenu : dict.nav.openMenu}
                  aria-expanded={mobileMenuOpen}
                  className="flex h-10 w-10 items-center justify-center border border-alabaster/18 bg-emerald-deep/75 text-alabaster-bright transition-colors hover:border-gold-accent sm:h-11 sm:w-11 lg:hidden cursor-pointer"
                >
                  {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              </>
            )}

            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-30 bg-[#030806]/78 backdrop-blur-sm lg:hidden"
          >
            <motion.nav
              aria-label={dict.nav.ariaMobile}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-b border-gold-accent/20 bg-emerald-canvas/98 px-4 pt-3 pb-5 shadow-2xl sm:px-6"
              style={{ marginTop: 'calc(4rem + env(safe-area-inset-top, 0px))' }}
            >
              <div className="mx-auto max-w-350 divide-y divide-alabaster/8">
                {NAV_ITEM_IDS.map((id) => {
                  const isActive = resolvedActiveSection === id;
                  return (
                    <div key={id}>
                      <button
                        type="button"
                        onClick={() => handleNavClick(id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex min-h-13 w-full items-center justify-between px-1 text-left text-base transition-colors cursor-pointer ${
                          isActive ? 'font-medium text-gold-soft' : 'text-[#D7D1C5]'
                        }`}
                      >
                        <span>{dict.nav.items[id]}</span>
                        {isActive && (
                          <span className="h-1.5 w-1.5 rounded-full bg-gold-soft" />
                        )}
                      </button>

                      {id === 'espaco' && (
                        <div className="mb-2.5 ml-2 flex flex-col border-l border-gold-accent/25 pl-3.5">
                          {SPACE_IDS.map((subId) => (
                            <button
                              key={subId}
                              type="button"
                              onClick={() => handleNavClick(subId)}
                              className="flex min-h-10 w-full items-center text-left text-sm text-[#A7A092] transition-colors hover:text-gold-soft cursor-pointer"
                            >
                              {spaceSubchapterLabels[subId]}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {isLoggedIn && (
                <div className="mx-auto mt-3.5 flex max-w-350 flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleOpenAccount}
                    aria-current={accountViewOpen ? 'page' : undefined}
                    className={`flex min-h-14 w-full items-center justify-between gap-3 border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      accountViewOpen
                        ? 'border-gold-soft bg-gold-accent/20 text-alabaster-bright'
                        : 'border-gold-accent/45 bg-gold-accent/10 text-alabaster-bright hover:border-gold-soft hover:bg-gold-accent/16'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold-accent/55 bg-[#152E24]/90 text-gold-soft">
                        <User className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="flex min-w-0 flex-col">
                        <span className="text-sm font-semibold tracking-[0.04em] text-gold-soft">
                          {extraCopy.myAccountLabel}
                        </span>
                        {user.username && (
                          <span className="truncate text-[11px] text-[#C8C1B4]">
                            @{user.username}
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-gold-soft"
                      aria-hidden="true"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex min-h-11 w-full items-center justify-center gap-2 border border-danger-soft/25 bg-danger-soft/5 px-3.5 text-xs font-medium tracking-[0.12em] text-danger-soft uppercase transition-colors hover:border-danger-soft/50 hover:text-alabaster-bright cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{extraCopy.logoutLabel}</span>
                  </button>
                </div>
              )}

              <div className="mx-auto mt-4 flex max-w-350 flex-col gap-1 border-t border-alabaster/10 px-1 pt-3.5 text-[10px] leading-relaxed tracking-[0.04em] text-[#7A756B]">
                <p>{extraCopy.rights(currentYear)}</p>
                <p>
                  {extraCopy.developedPrefix}{' '}
                  <span className="text-[#9C9689]">{DEVELOPER_NAME}</span>
                </p>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
