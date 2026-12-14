import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useI18n } from '../../i18n/translations';

function FlagBR({ className }) {
  return (
    <svg viewBox="0 0 32 18" className={className} aria-hidden="true">
      <rect width="32" height="18" fill="#009B3A" />
      <polygon points="16,2 29,9 16,16 3,9" fill="#FFDF00" />
      <circle cx="16" cy="9" r="3.9" fill="#002776" />
      <path
        d="M12.3 8.4 Q16 7.3 19.7 9.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="0.8"
      />
    </svg>
  );
}

function FlagUS({ className }) {
  return (
    <svg viewBox="0 0 32 18" className={className} aria-hidden="true">
      <rect width="32" height="18" fill="#FFFFFF" />
      <rect y="0" width="32" height="1.39" fill="#B22234" />
      <rect y="2.77" width="32" height="1.39" fill="#B22234" />
      <rect y="5.54" width="32" height="1.39" fill="#B22234" />
      <rect y="8.31" width="32" height="1.39" fill="#B22234" />
      <rect y="11.08" width="32" height="1.39" fill="#B22234" />
      <rect y="13.85" width="32" height="1.39" fill="#B22234" />
      <rect y="16.62" width="32" height="1.39" fill="#B22234" />
      <rect width="13.5" height="9.7" fill="#3C3B6E" />
      <circle cx="2.4" cy="2.1" r="0.6" fill="#FFFFFF" />
      <circle cx="5.3" cy="2.1" r="0.6" fill="#FFFFFF" />
      <circle cx="8.2" cy="2.1" r="0.6" fill="#FFFFFF" />
      <circle cx="11.1" cy="2.1" r="0.6" fill="#FFFFFF" />
      <circle cx="3.85" cy="4.85" r="0.6" fill="#FFFFFF" />
      <circle cx="6.75" cy="4.85" r="0.6" fill="#FFFFFF" />
      <circle cx="9.65" cy="4.85" r="0.6" fill="#FFFFFF" />
      <circle cx="2.4" cy="7.6" r="0.6" fill="#FFFFFF" />
      <circle cx="5.3" cy="7.6" r="0.6" fill="#FFFFFF" />
      <circle cx="8.2" cy="7.6" r="0.6" fill="#FFFFFF" />
      <circle cx="11.1" cy="7.6" r="0.6" fill="#FFFFFF" />
    </svg>
  );
}

function FlagES({ className }) {
  return (
    <svg viewBox="0 0 32 18" className={className} aria-hidden="true">
      <rect width="32" height="18" fill="#AA151B" />
      <rect y="4.5" width="32" height="9" fill="#F1BF00" />
      <rect x="7.2" y="7" width="2.8" height="4" rx="0.6" fill="#AA151B" />
      <rect x="7.7" y="6" width="1.8" height="0.9" fill="#C9A86A" />
    </svg>
  );
}

const LANGUAGES = [
  { code: 'pt', label: 'Português', Flag: FlagBR },
  { code: 'en', label: 'English', Flag: FlagUS },
  { code: 'es', label: 'Español', Flag: FlagES },
];

export function LanguageSwitcher() {
  const { locale, setLocale, dict } = useI18n();
  const [open, setOpen] = useState(false);

  const containerRef = useRef(null);
  const triggerRef = useRef(null);

  const activeLanguage =
    LANGUAGES.find((item) => item.code === locale) ?? LANGUAGES[0];
  const otherLanguages = LANGUAGES.filter(
    (item) => item.code !== activeLanguage.code
  );
  const ActiveFlag = activeLanguage.Flag;

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopImmediatePropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open]);

  const handleSelect = (code) => {
    setLocale(code);
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative flex items-center">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`${dict.nav.ariaLanguage}: ${activeLanguage.label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        title={activeLanguage.label}
        className={`flex h-9 items-center justify-center bg-transparent p-0 transition-opacity cursor-pointer ${
          open ? 'opacity-100' : 'opacity-90 hover:opacity-100'
        }`}
      >
        <ActiveFlag className="aspect-video w-7 rounded-xs object-cover sm:w-8" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label={dict.nav.ariaLanguage}
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-full right-0 z-50 mt-2 flex flex-col gap-2 bg-[#07120E]/92 p-1.5 shadow-xl backdrop-blur-md"
          >
            {otherLanguages.map(({ code, label, Flag }) => (
              <button
                key={code}
                type="button"
                role="menuitem"
                onClick={() => handleSelect(code)}
                aria-label={label}
                title={label}
                className="flex items-center justify-center bg-transparent p-0 opacity-75 transition-opacity hover:opacity-100 cursor-pointer"
              >
                <Flag className="aspect-video w-7 rounded-xs object-cover sm:w-8" />
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}