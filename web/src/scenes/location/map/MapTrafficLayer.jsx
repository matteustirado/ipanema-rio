import { memo, useEffect, useMemo, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { createTrafficFleet, stepTrafficFleet } from './trafficEngine';

const CAR_COUNT = 7;

export const MapTrafficLayer = memo(function MapTrafficLayer({
  isDaytime,
  isActive = true,
}) {
  const prefersReducedMotion = useReducedMotion();
  const trafficStateRef = useRef(null);
  const groupRefs = useRef([]);
  const isDaytimeRef = useRef(isDaytime);

  isDaytimeRef.current = isDaytime;

  const initialSlots = useMemo(() => {
    const created = createTrafficFleet(CAR_COUNT, isDaytimeRef.current);
    trafficStateRef.current = created;
    return created.fleet;
  }, []);

  useEffect(() => {
    if (!isActive || prefersReducedMotion) return undefined;

    let rafId = 0;
    let lastTs = performance.now();

    const loop = (now) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const state = trafficStateRef.current;
      if (state) {
        stepTrafficFleet(state, dt, isDaytimeRef.current);

        for (let i = 0; i < state.fleet.length; i += 1) {
          const vehicle = state.fleet[i];
          const node = groupRefs.current[i];
          if (!node) continue;

          if (!vehicle.active) {
            node.setAttribute('opacity', '0');
            continue;
          }

          node.setAttribute('opacity', '1');
          node.setAttribute(
            'transform',
            `translate(${vehicle.pos.x.toFixed(2)} ${vehicle.pos.y.toFixed(2)}) rotate(${vehicle.pos.angle.toFixed(1)})`
          );
        }
      }

      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (rafId !== 0 || document.hidden) return;
      lastTs = performance.now();
      rafId = window.requestAnimationFrame(loop);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startLoop();
      }
    };

    startLoop();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isActive, prefersReducedMotion]);

  return (
    <g aria-hidden="true">
      {initialSlots.map((slot, index) => {
        if (slot.kind === 'limo') {
          return (
            <g
              key="night-limo"
              ref={(el) => {
                groupRefs.current[index] = el;
              }}
              opacity="0"
            >
              <polygon
                points="13,-2.5 34,-7 34,7 13,2.5"
                fill="#F9EBC3"
                fillOpacity="0.26"
              />
              <rect
                x="-13"
                y="-3.2"
                width="26"
                height="6.4"
                rx="2"
                fill="#111614"
                stroke="#DFC38D"
                strokeOpacity="0.88"
                strokeWidth="0.9"
              />
              <rect x="-7.5" y="-2" width="13.5" height="4" rx="1" fill="#050C09" />
              <line
                x1="-10"
                y1="0"
                x2="9"
                y2="0"
                stroke="#DFC38D"
                strokeOpacity="0.4"
                strokeWidth="0.6"
              />
              <circle cx="12.5" cy="-1.7" r="1" fill="#FFF6D6" />
              <circle cx="12.5" cy="1.7" r="1" fill="#FFF6D6" />
              <circle cx="-12.5" cy="-1.7" r="0.9" fill="#E35D52" />
              <circle cx="-12.5" cy="1.7" r="0.9" fill="#E35D52" />
            </g>
          );
        }

        if (slot.kind === 'bus') {
          return (
            <g
              key={`day-bus-${slot.id}`}
              ref={(el) => {
                groupRefs.current[index] = el;
              }}
              opacity="0"
            >
              <rect
                x="-10.8"
                y="-3.2"
                width="21.6"
                height="6.4"
                rx="1.5"
                fill={slot.colorDay}
                fillOpacity="0.94"
                stroke="#050C09"
                strokeOpacity="0.5"
                strokeWidth="0.7"
              />
              <rect
                x="-8.6"
                y="-2.4"
                width="14.6"
                height="4.8"
                rx="0.8"
                fill={slot.accentColor}
                fillOpacity="0.86"
              />
              <rect
                x="-6.2"
                y="-1.5"
                width="3.6"
                height="3"
                rx="0.5"
                fill="#F4F1E8"
                fillOpacity="0.82"
              />
              <rect
                x="-0.4"
                y="-1.5"
                width="4.2"
                height="3"
                rx="0.5"
                fill="#F4F1E8"
                fillOpacity="0.82"
              />
              <rect
                x="6.8"
                y="-2.4"
                width="2.8"
                height="4.8"
                rx="0.6"
                fill="#0A1B16"
                fillOpacity="0.82"
              />
              <rect
                x="-10.1"
                y="-2.2"
                width="1"
                height="4.4"
                rx="0.4"
                fill="#0A1B16"
                fillOpacity="0.65"
              />
            </g>
          );
        }

        const bodyColor = isDaytime ? slot.colorDay : slot.colorNight;

        return (
          <g
            key={`car-${slot.id}`}
            ref={(el) => {
              groupRefs.current[index] = el;
            }}
            opacity="0"
          >
            {!isDaytime && (
              <polygon
                points="5,-1.8 18,-4.5 18,4.5 5,1.8"
                fill="#F6E5B8"
                fillOpacity="0.22"
              />
            )}
            <rect
              x="-5.5"
              y="-2.6"
              width="11"
              height="5.2"
              rx="1.6"
              fill={bodyColor}
              fillOpacity={isDaytime ? 0.92 : 0.86}
              stroke="#050C09"
              strokeOpacity="0.45"
              strokeWidth="0.6"
            />
            <rect
              x="-1.8"
              y="-1.8"
              width="4.4"
              height="3.6"
              rx="0.8"
              fill="#07120E"
              fillOpacity="0.65"
            />
            {!isDaytime && (
              <>
                <circle cx="5.2" cy="-1.4" r="0.8" fill="#FFF3C8" />
                <circle cx="5.2" cy="1.4" r="0.8" fill="#FFF3C8" />
                <circle cx="-5.2" cy="-1.4" r="0.7" fill="#E06458" />
                <circle cx="-5.2" cy="1.4" r="0.7" fill="#E06458" />
              </>
            )}
          </g>
        );
      })}
    </g>
  );
});