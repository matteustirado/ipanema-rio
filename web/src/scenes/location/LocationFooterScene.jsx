import { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  MapPin,
  Navigation,
  ShieldCheck,
} from 'lucide-react';
import { useSiteData } from '../../hooks/useSiteQueries';
import { pickLocalized, useCopy, useLocale } from '../../i18n/useTranslation';
import { copyTextToClipboard } from '../../utils/clipboard';
import {
  DEFAULT_MAPS_URL,
  DEFAULT_WAZE_URL,
  DEVELOPER_NAME,
  LOCATION_COPY,
} from './locationCopy';
import { IpanemaCustomMap } from './IpanemaCustomMap';

function sanitizeNavUrl(rawUrl, fallbackUrl) {
  const text = String(rawUrl || '').trim();
  if (!text) return fallbackUrl;
  try {
    const parsed = new URL(text);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return fallbackUrl;
  } catch {
    return fallbackUrl;
  }
}

export function LocationFooterScene({ isActive = true }) {
  const { data } = useSiteData();
  const { locale } = useLocale();
  const copy = useCopy(LOCATION_COPY);
  const [copied, setCopied] = useState(false);

  const currentYear = new Date().getFullYear();
  const holidays = useMemo(
    () => (Array.isArray(data?.pricing?.holidays) ? data.pricing.holidays : []),
    [data?.pricing?.holidays]
  );

  const locationData = useMemo(() => {
    const cms = data?.location ?? data?.venue ?? {};
    return {
      eyebrow: pickLocalized(cms.eyebrow, locale, copy.eyebrow),
      title: pickLocalized(cms.title, locale, copy.title),
      shortAddress: pickLocalized(cms.shortAddress, locale, copy.shortAddress),
      neighborhoodNote: pickLocalized(
        cms.neighborhoodNote,
        locale,
        copy.neighborhoodNote
      ),
      addressValue: pickLocalized(cms.address, locale, copy.addressValue),
      hoursValue: pickLocalized(cms.hours, locale, copy.hoursValue),
      adultNotice: pickLocalized(cms.adultNotice, locale, copy.adultNotice),
      mapsUrl: sanitizeNavUrl(cms.mapsUrl, DEFAULT_MAPS_URL),
      wazeUrl: sanitizeNavUrl(cms.wazeUrl, DEFAULT_WAZE_URL),
      mapVariant: String(cms.mapVariant || 'auto').trim(),
    };
  }, [data?.location, data?.venue, locale, copy]);

  const handleCopyAddress = async () => {
    const ok = await copyTextToClipboard(locationData.addressValue);
    if (!ok) {
      setCopied(false);
      return;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="flex w-full flex-1 flex-col justify-between py-1 lg:h-full lg:py-0">
      <div className="flex flex-1 flex-col justify-between gap-2.5 lg:my-auto lg:grid lg:flex-none lg:grid-cols-12 lg:items-center lg:gap-10">
        <div className="contents lg:col-span-5 lg:flex lg:flex-col lg:gap-5">
          <div className="order-1 min-w-0 space-y-2.5 lg:order-0 lg:space-y-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[10px] font-medium leading-none tracking-[0.2em] text-gold-soft uppercase sm:text-[11px]">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{locationData.eyebrow}</span>
              </p>
              <h2 className="mt-1.5 font-editorial text-balance text-xl font-normal leading-tight text-alabaster-bright min-[390px]:text-2xl sm:mt-2 sm:text-3xl lg:text-[2.75rem]">
                {locationData.title}
              </h2>
              <p className="mt-1.5 text-xs leading-snug text-[#C8C1B4] sm:mt-2 sm:text-sm sm:leading-relaxed">
                {locationData.neighborhoodNote}
              </p>
            </div>

            <div className="space-y-1.5 border-y border-alabaster/10 py-2.5 lg:space-y-3 lg:py-4">
              <div className="min-w-0">
                <p className="text-[9.5px] font-medium tracking-[0.16em] text-stone uppercase lg:text-[10px]">
                  {copy.addressLabel}
                </p>
                <p className="mt-0.5 text-xs leading-snug text-[#F5F0E6] lg:text-sm lg:leading-relaxed">
                  {locationData.addressValue}
                </p>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-[#D7D1C5] lg:text-xs">
                <Clock className="h-3.5 w-3.5 shrink-0 text-gold-accent" aria-hidden="true" />
                <span>
                  <span className="text-stone">{copy.hoursLabel}: </span>
                  {locationData.hoursValue}
                </span>
              </div>

              <div className="flex items-center gap-2 text-[10.5px] text-[#9C9689] lg:text-[11px]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-gold-accent/85" aria-hidden="true" />
                <span>{locationData.adultNotice}</span>
              </div>
            </div>
          </div>

          <div className="order-3 grid w-full grid-cols-[1fr_1fr_auto] gap-2 sm:gap-2.5 lg:order-0 lg:grid-cols-3 lg:gap-2 xl:gap-2.5">
            <a
              href={locationData.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={isActive ? 0 : -1}
              aria-label={copy.openGoogleMapsAria}
              className="btn-gold h-10 min-h-0 w-full justify-center gap-1.5 px-2.5 py-0 text-[11px] whitespace-nowrap lg:h-11 lg:px-2 lg:text-[10.5px] lg:tracking-[0.06em] xl:px-3 xl:text-[11px]"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{copy.googleMaps}</span>
            </a>

            <a
              href={locationData.wazeUrl}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={isActive ? 0 : -1}
              aria-label={copy.openWazeAria}
              className="button-glass h-10 min-h-0 w-full justify-center gap-1.5 px-2.5 py-0 text-[11px] uppercase whitespace-nowrap lg:h-11 lg:px-2 lg:text-[10.5px] lg:tracking-[0.06em] xl:px-3 xl:text-[11px]"
            >
              <Navigation className="h-3.5 w-3.5 shrink-0 text-gold-soft" aria-hidden="true" />
              <span>{copy.waze}</span>
            </a>

            <button
              type="button"
              tabIndex={isActive ? 0 : -1}
              onClick={handleCopyAddress}
              aria-label={copied ? copy.copied : copy.copyAddress}
              title={copied ? copy.copied : copy.copyAddress}
              className={`button-glass h-10 w-10 min-h-0 shrink-0 justify-center gap-1.5 p-0 text-[10.5px] tracking-[0.06em] uppercase whitespace-nowrap lg:h-11 lg:w-full lg:px-2 xl:px-3 xl:text-[11px] ${
                copied ? 'border-gold-accent text-gold-soft' : ''
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 shrink-0 text-gold-soft lg:h-3.5 lg:w-3.5" aria-hidden="true" />
                  <span className="hidden lg:inline">{copy.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 shrink-0 text-gold-soft lg:h-3.5 lg:w-3.5" aria-hidden="true" />
                  <span className="hidden lg:inline">{copy.copyAddress}</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="order-2 min-w-0 lg:order-0 lg:col-span-7">
          <IpanemaCustomMap
            address={locationData.shortAddress}
            fullAddress={locationData.addressValue}
            holidays={holidays}
            isActive={isActive}
            mapVariant={locationData.mapVariant}
          />
        </div>
      </div>

      <footer className="hidden shrink-0 items-center justify-between gap-4 border-t border-alabaster/10 pt-2.5 text-[10.5px] tracking-[0.04em] text-[#7A756B] lg:flex">
        <p>{copy.rights(currentYear)}</p>
        <p>
          {copy.developedPrefix}{' '}
          <span className="text-[#9C9689]">{DEVELOPER_NAME}</span>
        </p>
      </footer>
    </div>
  );
}
