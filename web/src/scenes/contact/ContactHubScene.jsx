import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useSiteData } from '../../hooks/useSiteQueries';
import { useCopy, useLocale } from '../../i18n/useTranslation';
import { CONTACT_COPY } from './contactCopy';
import { SocialLinksBar } from './SocialLinksBar';
import { resolveActiveSocialLinks } from './socialUtils';
import { GeneralContactForm } from './GeneralContactForm';
import { WorkWithUsForm } from './WorkWithUsForm';

export function ContactHubScene({ isActive = true }) {
  const [activeChannel, setActiveChannel] = useState('general');
  const { data } = useSiteData();
  const { locale } = useLocale();
  const copy = useCopy(CONTACT_COPY);
  const prefersReducedMotion = useReducedMotion();

  const socialLinks = useMemo(
    () => resolveActiveSocialLinks(data?.socialLinks, locale, copy.socialLabels),
    [data?.socialLinks, locale, copy.socialLabels]
  );

  return (
    <div className="flex h-full w-full flex-col justify-between gap-3 py-1 lg:justify-center lg:gap-0 lg:py-0">
      <div className="flex min-h-0 flex-1 flex-col lg:grid lg:h-124 lg:flex-none lg:grid-cols-12 lg:items-stretch lg:gap-10 xl:gap-12">
        <div className="shrink-0 lg:hidden">
          <div className="pb-2.5">
            <p className="text-[10px] font-medium tracking-[0.2em] text-gold-soft uppercase">
              {copy.eyebrow}
            </p>
            <h2
              title={copy.title}
              className="mt-1 truncate font-editorial text-[1.3rem] leading-tight text-alabaster-bright min-[390px]:text-[1.5rem] sm:text-3xl"
            >
              {copy.title}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label={copy.tabsAria}
            className="grid w-full grid-cols-2 border-b border-alabaster/12"
          >
            {copy.channels.map((channel) => {
              const isSelected = activeChannel === channel.id;
              return (
                <button
                  key={channel.id}
                  type="button"
                  role="tab"
                  tabIndex={isActive ? 0 : -1}
                  aria-selected={isSelected}
                  onClick={() => setActiveChannel(channel.id)}
                  className={`relative flex w-full items-center justify-center px-2 py-2.5 text-center text-[11px] tracking-[0.08em] uppercase whitespace-nowrap transition-colors min-[390px]:text-xs min-[390px]:tracking-widest cursor-pointer ${
                    isSelected ? 'font-medium text-alabaster-bright' : 'text-stone'
                  }`}
                >
                  <span className="truncate">{channel.title}</span>
                  {isSelected && (
                    <motion.span
                      layoutId="contact-mobile-tab-line"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gold-soft"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="hidden flex-col justify-between lg:col-span-4 lg:flex">
          <div className="space-y-8">
            <div>
              <p className="text-[11px] font-medium tracking-[0.2em] text-gold-soft uppercase">
                {copy.eyebrow}
              </p>
              <h2 className="mt-2.5 font-editorial text-balance text-4xl font-normal leading-[1.08] text-alabaster-bright xl:text-[2.7rem]">
                {copy.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#C8C1B4]">
                {copy.description}
              </p>
            </div>

            <div
              role="tablist"
              aria-label={copy.tabsAria}
              className="space-y-2 border-l border-alabaster/15"
            >
              {copy.channels.map((channel) => {
                const isSelected = activeChannel === channel.id;

                return (
                  <button
                    key={channel.id}
                    type="button"
                    role="tab"
                    tabIndex={isActive ? 0 : -1}
                    aria-selected={isSelected}
                    onClick={() => setActiveChannel(channel.id)}
                    className={`relative block w-full py-2.5 pl-5 text-left transition-colors cursor-pointer ${
                      isSelected ? 'text-alabaster-bright' : 'text-stone hover:text-[#D7D1C5]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="contact-desktop-tab-line"
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        className="absolute inset-y-0 -left-px w-0.5 bg-gold-soft"
                      />
                    )}
                    <p className="font-editorial text-2xl leading-tight">{channel.title}</p>
                    <p
                      className={`mt-1 text-xs leading-relaxed ${
                        isSelected ? 'text-[#C8C1B4]' : 'text-[#7A756B]'
                      }`}
                    >
                      {channel.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {socialLinks.length > 0 && (
            <div className="border-t border-alabaster/12 pt-5">
              <SocialLinksBar
                links={socialLinks}
                ariaLabel={copy.socialAria}
                isActive={isActive}
              />
            </div>
          )}
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain pt-4 lg:col-span-8 lg:h-full lg:border-l lg:border-alabaster/10 lg:pt-0 lg:pl-10 xl:pl-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeChannel}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{
                duration: prefersReducedMotion ? 0.12 : 0.2,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex min-h-0 flex-1 flex-col"
            >
              {activeChannel === 'general' ? <GeneralContactForm /> : <WorkWithUsForm />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {socialLinks.length > 0 && (
        <div className="flex shrink-0 items-center justify-center border-t border-alabaster/10 pt-2.5 lg:hidden">
          <SocialLinksBar
            links={socialLinks}
            ariaLabel={copy.socialAria}
            isActive={isActive}
            compact
          />
        </div>
      )}
    </div>
  );
}