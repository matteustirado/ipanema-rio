import { memo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { LANDMARKS } from './mapData';

export const MapLandmarksLayer = memo(function MapLandmarksLayer({
  landmarks = LANDMARKS,
  activeLandmark,
  shortAddress,
  isActive = true,
  onSelect,
}) {
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = isActive && !prefersReducedMotion;

  const handlePinKeyDown = (event, landmarkId) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(landmarkId);
    }
  };

  return (
    <g>
      <defs>
        <radialGradient id="clubGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#DFC38D" stopOpacity="0.38" />
          <stop offset="65%" stopColor="#C9A86A" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#C9A86A" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="beachFlagGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#22C55E" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#22C55E" stopOpacity="0" />
        </radialGradient>
      </defs>

      {activeLandmark.routePath && (
        <g key={`route-${activeLandmark.id}`}>
          <motion.path
            d={activeLandmark.routePath}
            fill="none"
            stroke="#DFC38D"
            strokeOpacity="0.18"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.65,
              ease: [0.16, 1, 0.3, 1],
            }}
          />
          <motion.path
            d={activeLandmark.routePath}
            fill="none"
            stroke="#DFC38D"
            strokeOpacity="0.34"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.65,
              ease: [0.16, 1, 0.3, 1],
            }}
          />
          <motion.path
            d={activeLandmark.routePath}
            fill="none"
            stroke="#DFC38D"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="6 5"
            initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.65,
              ease: [0.16, 1, 0.3, 1],
            }}
          />
        </g>
      )}

      <circle cx="418" cy="62" r="46" fill="url(#clubGlow)" />

      {landmarks.map((item) => {
        const isSelected = activeLandmark.id === item.id;

        if (item.primary) {
          const hasBeachFlag =
            typeof item.originX === 'number' && typeof item.originY === 'number';

          return (
            <g key={item.id}>
              {hasBeachFlag && (
                <g
                  role="button"
                  tabIndex={isActive ? 0 : -1}
                  aria-label="Praia de Ipanema · Farme de Amoedo"
                  onClick={() => onSelect(item.id)}
                  onKeyDown={(event) => handlePinKeyDown(event, item.id)}
                  className="cursor-pointer focus:outline-none"
                >
                  {isSelected && (
                    <circle
                      cx={item.originX}
                      cy={item.originY - 6}
                      r="20"
                      fill="url(#beachFlagGlow)"
                    />
                  )}
                  <ellipse
                    cx={item.originX + 1.5}
                    cy={item.originY + 0.8}
                    rx="7"
                    ry="2.3"
                    fill="#050C09"
                    fillOpacity="0.45"
                  />
                  {isSelected && shouldAnimate && (
                    <motion.circle
                      cx={item.originX}
                      cy={item.originY}
                      r="5"
                      fill="none"
                      stroke="#4ADE80"
                      strokeWidth="1.2"
                      animate={{ r: [4, 13], opacity: [0.8, 0] }}
                      transition={{
                        duration: 2.2,
                        repeat: Infinity,
                        ease: 'easeOut',
                      }}
                    />
                  )}
                  <circle
                    cx={item.originX}
                    cy={item.originY}
                    r="2.6"
                    fill="#22C55E"
                    stroke="#050C09"
                    strokeWidth="1.1"
                  />
                  <line
                    x1={item.originX}
                    y1={item.originY}
                    x2={item.originX}
                    y2={item.originY - 21}
                    stroke="#F4EFE2"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <polygon
                    points={`${item.originX + 0.7},${item.originY - 20.8} ${item.originX + 17.5},${item.originY - 15.4} ${item.originX + 0.7},${item.originY - 9.8}`}
                    fill="#22C55E"
                    stroke="#DCFCE7"
                    strokeOpacity="0.85"
                    strokeWidth="0.9"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx={item.originX}
                    cy={item.originY - 21.5}
                    r="1.4"
                    fill="#DFC38D"
                  />
                </g>
              )}

              <g
                role="button"
                tabIndex={isActive ? 0 : -1}
                aria-label={item.label}
                onClick={() => onSelect(item.id)}
                onKeyDown={(event) => handlePinKeyDown(event, item.id)}
                className="cursor-pointer focus:outline-none"
              >
                {shouldAnimate && (
                  <motion.circle
                    cx={item.x}
                    cy={item.y}
                    r="14"
                    fill="none"
                    stroke="#DFC38D"
                    strokeWidth="1.2"
                    animate={{ r: [10, 22], opacity: [0.75, 0] }}
                    transition={{
                      duration: 2.3,
                      repeat: Infinity,
                      ease: 'easeOut',
                    }}
                  />
                )}
                <circle
                  cx={item.x}
                  cy={item.y}
                  r="9.5"
                  fill="#050C09"
                  stroke="#DFC38D"
                  strokeWidth="2"
                />
                <circle cx={item.x} cy={item.y} r="4" fill="#DFC38D" />

                <g transform={`translate(${item.x + 15}, ${item.y - 14})`}>
                  <rect
                    x="0"
                    y="0"
                    width="162"
                    height="36"
                    rx="2"
                    fill="#050C09"
                    fillOpacity="0.92"
                    stroke="#C9A86A"
                    strokeOpacity="0.65"
                    strokeWidth="0.9"
                  />
                  <text
                    x="10"
                    y="15"
                    fill="#DFC38D"
                    fontSize="9"
                    fontWeight="600"
                    letterSpacing="0.12em"
                    fontFamily="Inter Tight, sans-serif"
                  >
                    IPANEMA MEN’S CLUB
                  </text>
                  <text
                    x="10"
                    y="28"
                    fill="#D7D1C5"
                    fontSize="8.5"
                    letterSpacing="0.04em"
                    fontFamily="Inter Tight, sans-serif"
                  >
                    {shortAddress}
                  </text>
                </g>
              </g>
            </g>
          );
        }

        return (
          <g
            key={item.id}
            role="button"
            tabIndex={isActive ? 0 : -1}
            aria-label={item.label}
            onClick={() => onSelect(item.id)}
            onKeyDown={(event) => handlePinKeyDown(event, item.id)}
            className="cursor-pointer focus:outline-none"
          >
            <circle
              cx={item.x}
              cy={item.y}
              r={isSelected ? 12 : 10}
              fill={isSelected ? '#C9A86A' : '#081510'}
              stroke="#DFC38D"
              strokeOpacity={isSelected ? 1 : 0.65}
              strokeWidth="1.4"
            />
            <text
              x={item.x}
              y={item.y + 3.5}
              textAnchor="middle"
              fill={isSelected ? '#050C09' : '#DFC38D'}
              fontSize="9"
              fontWeight="700"
              fontFamily="Inter Tight, sans-serif"
            >
              {item.badge}
            </text>
          </g>
        );
      })}
    </g>
  );
});
