import { memo } from 'react';
import { CITY_BLOCKS } from './mapData';

export const MapGridLayer = memo(function MapGridLayer({
  isDaytime,
  isRainy = false,
}) {
  const canvasFill = isRainy
    ? isDaytime
      ? '#091716'
      : '#040A0A'
    : isDaytime
      ? '#0D211B'
      : '#050D0A';

  const blockFill = isRainy
    ? isDaytime
      ? '#112623'
      : '#091615'
    : isDaytime
      ? '#16342A'
      : '#0C1C16';

  const parkFill = isRainy
    ? isDaytime
      ? '#16362E'
      : '#0F2520'
    : isDaytime
      ? '#1D4736'
      : '#132E23';

  const blockStroke = isDaytime && !isRainy ? '#DFC38D' : '#F2EDE2';
  const blockStrokeOpacity = isDaytime && !isRainy ? 0.14 : 0.08;
  const minorStreet = isDaytime ? '#244A3C' : '#193027';
  const majorStreet = isDaytime ? '#366856' : '#244236';

  return (
    <g>
      <rect
        x="0"
        y="0"
        width="680"
        height="420"
        fill={canvasFill}
        fillOpacity={isDaytime ? 0.86 : 0.78}
      />

      <g>
        {CITY_BLOCKS.map((block, index) => (
          <rect
            key={`block-${index}`}
            x={block.x}
            y={block.y}
            width={block.w}
            height={block.h}
            rx="3"
            fill={blockFill}
            fillOpacity={isDaytime ? 0.92 : 0.88}
            stroke={blockStroke}
            strokeOpacity={blockStrokeOpacity}
            strokeWidth="0.9"
          />
        ))}

        <path
          d="M 483 0 L 534 0 L 534 105 L 426 105 L 426 49 L 472 49 Q 483 49, 483 38 Z"
          fill={blockFill}
          fillOpacity={isDaytime ? 0.92 : 0.88}
          stroke={blockStroke}
          strokeOpacity={blockStrokeOpacity}
          strokeWidth="0.9"
        />

        <path
          d="M 426 277 L 626 277 Q 636 277, 642 281 L 584 328 Q 578 330, 570 330 L 426 330 Z"
          fill={blockFill}
          fillOpacity={isDaytime ? 0.92 : 0.88}
          stroke={blockStroke}
          strokeOpacity={blockStrokeOpacity}
          strokeWidth="0.9"
        />

        <path
          d="M 656 289 L 680 307 L 680 356 L 605 329 Z"
          fill={blockFill}
          fillOpacity={isDaytime ? 0.88 : 0.84}
          stroke={blockStroke}
          strokeOpacity={blockStrokeOpacity}
          strokeWidth="0.9"
        />

        <path
          d="M 645 203 L 680 205 L 680 247 L 653 271 L 645 266 Z"
          fill={blockFill}
          fillOpacity={isDaytime ? 0.88 : 0.84}
          stroke={blockStroke}
          strokeOpacity={blockStrokeOpacity}
          strokeWidth="0.9"
        />
      </g>

      <g>
        <rect
          x="63"
          y="119"
          width="112"
          height="64"
          rx="4"
          fill={parkFill}
          fillOpacity="0.94"
          stroke="#C9A86A"
          strokeOpacity={isDaytime && !isRainy ? 0.42 : 0.28}
          strokeWidth="1"
        />
        <path
          d="M 66 178 Q 108 156, 172 122 M 72 124 Q 112 152, 172 178"
          fill="none"
          stroke="#C9A86A"
          strokeOpacity={isDaytime ? 0.22 : 0.14}
          strokeWidth="0.9"
        />
        <circle
          cx="84"
          cy="134"
          r="9"
          fill={isDaytime ? '#29634B' : '#1A3D2F'}
          fillOpacity={isRainy ? 0.48 : 0.72}
        />
        <circle
          cx="154"
          cy="168"
          r="10"
          fill={isDaytime ? '#29634B' : '#1A3D2F'}
          fillOpacity={isRainy ? 0.42 : 0.65}
        />
      </g>

      <g>
        <path
          d="M 543 200 L 608 200 Q 630 204, 629 232 Q 628 260, 608 263 L 543 263 Z"
          fill={parkFill}
          fillOpacity="0.94"
          stroke="#C9A86A"
          strokeOpacity={isDaytime && !isRainy ? 0.42 : 0.28}
          strokeWidth="1"
        />
        <ellipse
          cx="587"
          cy="232"
          rx="22"
          ry="17"
          fill="none"
          stroke="#C9A86A"
          strokeOpacity={isDaytime ? 0.28 : 0.18}
          strokeWidth="0.9"
          strokeDasharray="3 2.5"
        />
        <circle
          cx="560"
          cy="214"
          r="8"
          fill={isDaytime ? '#29634B' : '#1A3D2F'}
          fillOpacity={isRainy ? 0.48 : 0.72}
        />
        <circle
          cx="611"
          cy="248"
          r="8.5"
          fill={isDaytime ? '#29634B' : '#1A3D2F'}
          fillOpacity={isRainy ? 0.42 : 0.65}
        />
      </g>

      <g fill="none" stroke={minorStreet} strokeWidth="1.2" strokeLinecap="round">
        <path
          d="M 0 42 L 466 42 Q 476 42, 476 32 L 476 0"
          stroke={isDaytime ? '#326050' : '#244236'}
          strokeWidth="1.6"
        />

        <line
          x1="0"
          y1="77"
          x2="182"
          y2="77"
          stroke={isDaytime ? '#2B5446' : '#1E382E'}
          strokeWidth="1.3"
        />

        <line
          x1="0"
          y1="112"
          x2="680"
          y2="112"
          stroke={isDaytime ? '#2E594A' : '#213B31'}
          strokeWidth="1.5"
        />

        <path
          d="M 0 192 L 638 192 L 680 196"
          stroke={majorStreet}
          strokeWidth="2.4"
        />

        <path
          d="M 0 270 L 638 270 Q 648 272, 656 278 L 680 296"
          stroke={isDaytime ? '#2E594A' : '#213B31'}
          strokeWidth="1.6"
        />

        <path
          d="M 590 338 L 656 278 L 680 256"
          stroke={isDaytime ? '#326050' : '#244236'}
          strokeWidth="1.9"
        />

        <path
          d="M 0 338 L 588 338 Q 608 338, 626 345 L 680 366"
          stroke={majorStreet}
          strokeWidth="8.5"
          strokeOpacity="0.55"
        />
        <path
          d="M 0 338 L 588 338 Q 608 338, 626 345 L 680 366"
          stroke={isDaytime ? '#88B4A3' : '#3C5F50'}
          strokeWidth="0.7"
          strokeDasharray="6 6"
          strokeOpacity="0.5"
        />

        <line x1="56" y1="0" x2="56" y2="338" />
        <line x1="182" y1="0" x2="182" y2="338" />
        <line x1="300" y1="0" x2="300" y2="338" />

        <line x1="536" y1="112" x2="536" y2="270" strokeWidth="1.4" />

        <line
          x1="638"
          y1="112"
          x2="638"
          y2="270"
          stroke={isDaytime ? '#2E594A' : '#213B31'}
          strokeWidth="1.5"
        />
      </g>

      <line
        x1="418"
        y1="0"
        x2="418"
        y2="338"
        stroke="#C9A86A"
        strokeOpacity={isDaytime ? 0.65 : 0.48}
        strokeWidth="2.6"
      />
    </g>
  );
});