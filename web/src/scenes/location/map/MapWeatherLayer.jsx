import { memo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const CLOUD_SHADOWS = [
  { id: 'cs-1', y: 78, scale: 1.1, duration: 34, delay: 0 },
  { id: 'cs-2', y: 196, scale: 1.35, duration: 42, delay: 9 },
  { id: 'cs-3', y: 292, scale: 0.95, duration: 29, delay: 17 },
];

const RAIN_STREAKS = [
  { x: 48, y: 18, len: 18, duration: 0.85, delay: 0.05 },
  { x: 106, y: 54, len: 22, duration: 0.92, delay: 0.32 },
  { x: 162, y: 12, len: 16, duration: 0.78, delay: 0.64 },
  { x: 218, y: 82, len: 20, duration: 0.88, delay: 0.18 },
  { x: 274, y: 28, len: 22, duration: 0.95, delay: 0.51 },
  { x: 332, y: 66, len: 18, duration: 0.82, delay: 0.79 },
  { x: 388, y: 16, len: 21, duration: 0.9, delay: 0.24 },
  { x: 444, y: 74, len: 17, duration: 0.8, delay: 0.58 },
  { x: 502, y: 34, len: 22, duration: 0.94, delay: 0.12 },
  { x: 558, y: 60, len: 19, duration: 0.86, delay: 0.44 },
  { x: 614, y: 20, len: 20, duration: 0.89, delay: 0.71 },
  { x: 656, y: 88, len: 16, duration: 0.81, delay: 0.36 },
  { x: 84, y: 158, len: 20, duration: 0.87, delay: 0.29 },
  { x: 196, y: 190, len: 18, duration: 0.83, delay: 0.61 },
  { x: 312, y: 168, len: 21, duration: 0.91, delay: 0.14 },
  { x: 428, y: 184, len: 19, duration: 0.85, delay: 0.48 },
  { x: 542, y: 162, len: 22, duration: 0.93, delay: 0.76 },
  { x: 632, y: 198, len: 17, duration: 0.8, delay: 0.21 },
];

export const MapWeatherLayer = memo(function MapWeatherLayer({
  isDaytime,
  isRainy,
  isCold,
  isActive = true,
}) {
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = isActive && !prefersReducedMotion;
  const showSunClouds = isDaytime && !isRainy && !isCold && shouldAnimate;

  return (
    <g aria-hidden="true" className="pointer-events-none">
      <defs>
        <radialGradient id="cloudShadowSoft" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#030A07" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#030A07" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#030A07" stopOpacity="0" />
        </radialGradient>
      </defs>

      {showSunClouds && (
        <g>
          {CLOUD_SHADOWS.map((cloud) => (
            <motion.g
              key={cloud.id}
              initial={{ x: -220, y: cloud.y }}
              animate={{ x: 900, y: cloud.y + 22 }}
              transition={{
                duration: cloud.duration,
                delay: cloud.delay,
                repeat: Infinity,
                ease: 'linear',
              }}
            >
              <g transform={`scale(${cloud.scale})`}>
                <ellipse cx="0" cy="0" rx="92" ry="38" fill="url(#cloudShadowSoft)" />
                <ellipse cx="48" cy="10" rx="70" ry="30" fill="url(#cloudShadowSoft)" />
                <ellipse cx="-44" cy="12" rx="58" ry="26" fill="url(#cloudShadowSoft)" />
              </g>
            </motion.g>
          ))}
        </g>
      )}

      {isRainy && (
        <g>
          <rect
            x="0"
            y="0"
            width="680"
            height="420"
            fill={isDaytime ? '#0A191B' : '#040B0D'}
            fillOpacity={isDaytime ? 0.28 : 0.22}
          />
          {shouldAnimate &&
            RAIN_STREAKS.map((drop, index) => (
              <motion.line
                key={`rain-${index}`}
                x1={drop.x}
                y1={drop.y}
                x2={drop.x - 6}
                y2={drop.y + drop.len}
                stroke={isDaytime ? '#B8D8D2' : '#8EB0AA'}
                strokeWidth="0.9"
                strokeLinecap="round"
                initial={{ x: 0, y: -40, opacity: 0 }}
                animate={{ x: -58, y: 210, opacity: [0, 0.52, 0.46, 0] }}
                transition={{
                  duration: drop.duration,
                  delay: drop.delay,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              />
            ))}
        </g>
      )}
    </g>
  );
});