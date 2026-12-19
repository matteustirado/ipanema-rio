import { useMemo, useState } from 'react';
import { CloudRain, Moon, Sun } from 'lucide-react';
import { useIpanemaWeather } from '../../hooks/useIpanemaWeather';
import { useRioClock } from '../../hooks/useRioClock';
import { useCopy, useLocale } from '../../i18n/useTranslation';
import { LOCATION_COPY } from './locationCopy';
import { getLandmarks, getRioMapSchedule } from './map/mapData';
import { MapGridLayer } from './map/MapGridLayer';
import { MapBeachLayer } from './map/MapBeachLayer';
import { MapTrafficLayer } from './map/MapTrafficLayer';
import { MapWeatherLayer } from './map/MapWeatherLayer';
import { MapLabelsLayer } from './map/MapLabelsLayer';
import { MapLandmarksLayer, MapRouteLayer } from './map/MapLandmarksLayer';
import { MapLegendBar } from './map/MapLegendBar';

export function IpanemaCustomMap({
  address = 'Rua Farme de Amoedo, 118',
  fullAddress = '',
  holidays = [],
  isActive = true,
  mapVariant = 'auto',
}) {
  const [selectedId, setSelectedId] = useState('club');

  const rioClock = useRioClock();
  const { data: weather } = useIpanemaWeather();
  const { locale } = useLocale();
  const copy = useCopy(LOCATION_COPY).map;

  const landmarks = useMemo(
    () => getLandmarks(locale, fullAddress),
    [locale, fullAddress]
  );

  const schedule = useMemo(
    () => getRioMapSchedule(rioClock, holidays, locale),
    [rioClock, holidays, locale]
  );

  const autoIsDaytime =
    typeof weather?.isDaytime === 'boolean'
      ? weather.isDaytime
      : schedule.isDaytime;
  const autoIsRainy = Boolean(weather?.isRainy);
  const autoIsCold = Boolean(weather?.isCold);

  const variant = String(mapVariant || 'auto').trim();
  const isDaytime =
    variant === 'auto'
      ? autoIsDaytime
      : variant.startsWith('day-');
  const isRainy =
    variant === 'auto'
      ? autoIsRainy
      : variant.endsWith('-rain');
  const isCold =
    variant === 'auto'
      ? autoIsCold
      : variant.endsWith('-cold');

  const modeId = isDaytime
    ? isRainy
      ? 'day-rain'
      : 'day-clear'
    : isRainy
      ? 'night-rain'
      : 'night-clear';

  const activeLandmark =
    landmarks.find((item) => item.id === selectedId) ?? landmarks[0];
  const shortAddress = address.split('·')[0]?.trim() || 'Rua Farme de Amoedo, 118';

  return (
    <div className="relative flex w-full flex-col">
      <div
        className="relative w-full select-none"
        style={{
          maskImage:
            'radial-gradient(96% 94% at 50% 49%, #000 74%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(96% 94% at 50% 49%, #000 74%, transparent 100%)',
        }}
      >
        <svg
          viewBox="0 0 680 420"
          role="img"
          aria-label={copy.mapAria(shortAddress)}
          className="h-auto w-full"
        >
          <MapGridLayer isDaytime={isDaytime} isRainy={isRainy} />
          <MapBeachLayer
            isDaytime={isDaytime}
            isRainy={isRainy}
            isCold={isCold}
            isActive={isActive}
          />
          <MapRouteLayer activeLandmark={activeLandmark} />
          <MapTrafficLayer isDaytime={isDaytime} isActive={isActive} />
          <MapWeatherLayer
            isDaytime={isDaytime}
            isRainy={isRainy}
            isCold={isCold}
            isActive={isActive}
          />
          <MapLabelsLayer
            isDaytime={isDaytime}
            metroCompactLabel={schedule.metroCompactLabel}
            temperature={weather?.temperature}
          />
          <MapLandmarksLayer
            landmarks={landmarks}
            activeLandmark={activeLandmark}
            shortAddress={shortAddress}
            isActive={isActive}
            onSelect={setSelectedId}
          />
        </svg>

        <div className="pointer-events-none absolute top-2 left-3 inline-flex items-center gap-1.5 text-[10px] tracking-[0.16em] text-gold-soft/90 uppercase tabular-nums">
          {isRainy ? (
            <CloudRain className="h-3 w-3" aria-hidden="true" />
          ) : isDaytime ? (
            <Sun className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Moon className="h-3 w-3" aria-hidden="true" />
          )}
          <span>
            {copy.modes[modeId]} · {schedule.clock}
          </span>
        </div>
      </div>

      <MapLegendBar
        landmarks={landmarks}
        activeLandmark={activeLandmark}
        metroDetailLabel={schedule.metroDetailLabel}
        isActive={isActive}
        onSelect={setSelectedId}
      />
    </div>
  );
}
