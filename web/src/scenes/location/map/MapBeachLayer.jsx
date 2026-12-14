import { memo, useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BEACH_UMBRELLAS, SAND_FOOTPRINTS } from './mapData';

const FOOTPRINT_CYCLE_SECONDS = 10;

const WATER_RAINDROPS = [
  { x: 64, y: 390, delay: 0.1, duration: 1.7 },
  { x: 128, y: 406, delay: 0.65, duration: 1.9 },
  { x: 194, y: 386, delay: 1.15, duration: 1.6 },
  { x: 256, y: 402, delay: 0.35, duration: 1.85 },
  { x: 318, y: 388, delay: 0.9, duration: 1.75 },
  { x: 392, y: 385, delay: 1.35, duration: 1.65 },
  { x: 458, y: 396, delay: 0.5, duration: 1.8 },
  { x: 548, y: 390, delay: 0.25, duration: 1.7 },
  { x: 616, y: 406, delay: 1.05, duration: 1.9 },
];

function pickRandomBuoyPosition() {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const x = Math.round(84 + Math.random() * 470);
    const y = Math.round(386 + Math.random() * 20);
    const overlapsBeachLabel = x > 168 && x < 476 && y > 391;
    if (!overlapsBeachLabel) {
      return { x, y };
    }
  }
  return { x: 518, y: 394 };
}

function SandFootprintTrail({ isDaytime, animate }) {
  const total = SAND_FOOTPRINTS.length;
  const peakOpacity = isDaytime ? 0.62 : 0.45;
  const printFill = isDaytime ? '#3C2E1B' : '#0B0E0C';

  return (
    <g>
      {SAND_FOOTPRINTS.map((step, index) => {
        if (!animate) {
          return (
            <g
              key={`fp-${index}`}
              transform={`translate(${step.x} ${step.y}) rotate(${step.angle})`}
              opacity={peakOpacity * 0.7}
            >
              <ellipse cx="-1.3" cy={step.side * 0.35} rx="1.15" ry="0.75" fill={printFill} />
              <ellipse cx="1.4" cy={step.side * 0.15} rx="1.45" ry="0.95" fill={printFill} />
            </g>
          );
        }

        const appearAt = (index * 0.34) / FOOTPRINT_CYCLE_SECONDS;
        const appearedAt = (index * 0.34 + 0.24) / FOOTPRINT_CYCLE_SECONDS;
        const reverseIndex = total - 1 - index;
        const fadeStart = (5.0 + reverseIndex * 0.34) / FOOTPRINT_CYCLE_SECONDS;
        const fadeEnd = (5.0 + reverseIndex * 0.34 + 0.34) / FOOTPRINT_CYCLE_SECONDS;

        return (
          <motion.g
            key={`fp-${index}`}
            transform={`translate(${step.x} ${step.y}) rotate(${step.angle})`}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0, peakOpacity, peakOpacity, 0, 0] }}
            transition={{
              duration: FOOTPRINT_CYCLE_SECONDS,
              times: [0, appearAt, appearedAt, fadeStart, fadeEnd, 1],
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <ellipse cx="-1.3" cy={step.side * 0.35} rx="1.15" ry="0.75" fill={printFill} />
            <ellipse cx="1.4" cy={step.side * 0.15} rx="1.45" ry="0.95" fill={printFill} />
          </motion.g>
        );
      })}
    </g>
  );
}

function WaterRainRipples({ isDaytime, animate }) {
  if (!animate) return null;
  const strokeColor = isDaytime ? '#BCE4DC' : '#8EB5AC';

  return (
    <g>
      {WATER_RAINDROPS.map((drop, index) => (
        <g key={`water-drop-${index}`} transform={`translate(${drop.x} ${drop.y})`}>
          <motion.ellipse
            cx="0"
            cy="0"
            rx="2"
            ry="0.9"
            fill="none"
            stroke={strokeColor}
            strokeWidth="0.85"
            animate={{ rx: [1.5, 9.5], ry: [0.7, 3.6], opacity: [0.78, 0] }}
            transition={{
              duration: drop.duration,
              delay: drop.delay,
              repeat: Infinity,
              ease: 'easeOut',
            }}
          />
          <motion.circle
            cx="0"
            cy="0"
            r="1.1"
            fill={strokeColor}
            animate={{ opacity: [0.85, 0], scale: [1, 0.3] }}
            transition={{
              duration: 0.4,
              delay: drop.delay,
              repeat: Infinity,
              repeatDelay: Math.max(0.2, drop.duration - 0.4),
              ease: 'easeOut',
            }}
          />
        </g>
      ))}
    </g>
  );
}

export const MapBeachLayer = memo(function MapBeachLayer({
  isDaytime,
  isRainy = false,
  isCold = false,
  isActive = true,
}) {
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = isActive && !prefersReducedMotion;
  const buoyPos = useMemo(() => pickRandomBuoyPosition(), []);

  const showUmbrellas = isDaytime && !isRainy && !isCold;
  const showBonfire = !isDaytime && !isRainy;
  const showWaterDrops = isRainy || isCold;

  const oceanGradientId = isRainy
    ? 'url(#ipanemaOceanRain)'
    : isDaytime
      ? 'url(#ipanemaOceanDay)'
      : 'url(#ipanemaOceanNight)';

  const sandGradientId =
    isDaytime && !isRainy ? 'url(#ipanemaSandDay)' : 'url(#ipanemaSandNight)';

  return (
    <g aria-hidden="true">
      <defs>
        <linearGradient id="ipanemaOceanDay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1D6457" stopOpacity="0.88" />
          <stop offset="60%" stopColor="#12473E" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#092721" stopOpacity="0.24" />
        </linearGradient>
        <linearGradient id="ipanemaOceanNight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#102C24" stopOpacity="0.72" />
          <stop offset="65%" stopColor="#081A15" stopOpacity="0.54" />
          <stop offset="100%" stopColor="#050C09" stopOpacity="0.14" />
        </linearGradient>
        <linearGradient id="ipanemaOceanRain" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#12383A" stopOpacity="0.82" />
          <stop offset="65%" stopColor="#0A2124" stopOpacity="0.64" />
          <stop offset="100%" stopColor="#050F12" stopOpacity="0.18" />
        </linearGradient>
        <linearGradient id="ipanemaSandDay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DEC58E" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#C9A86A" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id="ipanemaSandNight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C9A86A" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#C9A86A" stopOpacity="0.05" />
        </linearGradient>
        <radialGradient id="bonfireAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF9E44" stopOpacity="0.62" />
          <stop offset="45%" stopColor="#E6692E" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#E6692E" stopOpacity="0" />
        </radialGradient>
      </defs>

      <path
        d="M 0 345 L 588 345 Q 608 345, 626 352 L 680 373 L 680 398 Q 620 376, 588 375 T 340 376 Q 170 370, 0 376 Z"
        fill={sandGradientId}
      />

      <path
        d="M 0 376 Q 170 370, 340 376 T 588 375 Q 620 376, 680 398 L 680 420 L 0 420 Z"
        fill={oceanGradientId}
      />
      <path
        d="M 0 376 Q 170 370, 340 376 T 588 375 Q 620 376, 680 398"
        fill="none"
        stroke={isDaytime && !isRainy ? '#B8E0D4' : '#7DA394'}
        strokeOpacity={isDaytime && !isRainy ? 0.45 : 0.28}
        strokeWidth="1.2"
      />

      {!isRainy && (
        <SandFootprintTrail isDaytime={isDaytime} animate={shouldAnimate} />
      )}

      {showUmbrellas && (
        <g>
          {BEACH_UMBRELLAS.map((umbrella, idx) => (
            <g key={`umb-${idx}`} transform={`translate(${umbrella.x}, ${umbrella.y})`}>
              <ellipse cx="1.8" cy="2.2" rx="5.2" ry="4" fill="#050C09" fillOpacity="0.28" />
              <circle cx="0" cy="0" r="5.2" fill={umbrella.primary} />
              <path
                d="M 0 0 L 0 -5.2 A 5.2 5.2 0 0 1 5.2 0 Z"
                fill={umbrella.accent}
                fillOpacity="0.9"
              />
              <path
                d="M 0 0 L 0 5.2 A 5.2 5.2 0 0 1 -5.2 0 Z"
                fill={umbrella.accent}
                fillOpacity="0.9"
              />
              <circle cx="0" cy="0" r="1" fill="#F7F3EA" />
            </g>
          ))}
        </g>
      )}

      {showBonfire && (
        <g transform="translate(262, 360)">
          <motion.circle
            cx="0"
            cy="0"
            r="24"
            fill="url(#bonfireAura)"
            animate={
              shouldAnimate
                ? { scale: [0.92, 1.12, 0.96], opacity: [0.75, 1, 0.8] }
                : undefined
            }
            transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
          />
          <line
            x1="-5.5"
            y1="3"
            x2="5.5"
            y2="-1"
            stroke="#6E4627"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="-5.5"
            y1="-1"
            x2="5.5"
            y2="3"
            stroke="#58361D"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <motion.path
            d="M -4.2 1 Q -5 -5.5, 0 -10.5 Q 5 -5.5, 4.2 1 Q 0 3.2, -4.2 1 Z"
            fill="#EE6C2E"
            animate={
              shouldAnimate
                ? { scaleY: [0.92, 1.14, 0.95], scaleX: [1, 0.94, 1.04] }
                : undefined
            }
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '0px 2px' }}
          />
          <motion.path
            d="M -2.3 1 Q -2.6 -3.5, 0 -6.8 Q 2.6 -3.5, 2.3 1 Z"
            fill="#FFD166"
            animate={
              shouldAnimate
                ? { scaleY: [1, 1.2, 0.92], y: [0, -0.8, 0] }
                : undefined
            }
            transition={{ duration: 0.65, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '0px 1px' }}
          />
        </g>
      )}

      {showWaterDrops && (
        <WaterRainRipples isDaytime={isDaytime} animate={shouldAnimate} />
      )}

      <g transform={`translate(${buoyPos.x}, ${buoyPos.y})`}>
        {shouldAnimate && (
          <motion.ellipse
            cx="0"
            cy="1.5"
            rx="10"
            ry="4.2"
            fill="none"
            stroke={isDaytime ? '#C8EFE4' : '#8DB3A5'}
            strokeWidth="0.9"
            animate={{ rx: [7, 15], ry: [3, 6.2], opacity: [0.55, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeOut' }}
          />
        )}
        <motion.g
          animate={
            shouldAnimate
              ? { y: [-1.8, 1.8, -1.8], rotate: [-6, 6, -6] }
              : undefined
          }
          transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
        >
          <circle cx="0" cy="0" r="5.6" fill="none" stroke="#F26A4B" strokeWidth="2.6" />
          <circle
            cx="0"
            cy="0"
            r="5.6"
            fill="none"
            stroke="#F7F3EA"
            strokeWidth="2.6"
            strokeDasharray="4.4 4.4"
          />
        </motion.g>
      </g>
    </g>
  );
});