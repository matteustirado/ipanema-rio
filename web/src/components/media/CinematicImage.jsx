import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

export function CinematicImage({
  src,
  alt,
  aspectClass = 'aspect-[16/10]',
  className = '',
  lightingMode = 'night',
  enableRipples = true,
  caption = '',
  priority = false,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const ripplesRef = useRef([]);
  const rafRef = useRef(null);
  const lastRippleAtRef = useRef(0);

  const [hasError, setHasError] = useState(false);
  const [canUseInteractiveFx, setCanUseInteractiveFx] = useState(false);
  const [pointer, setPointer] = useState({
    x: 0,
    y: 0,
    glowX: 50,
    glowY: 50,
    active: false,
  });

  useEffect(() => {
    setHasError(false);
  }, [src]);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncCapability = () => {
      setCanUseInteractiveFx(finePointer.matches && !reducedMotion.matches);
    };

    syncCapability();
    finePointer.addEventListener('change', syncCapability);
    reducedMotion.addEventListener('change', syncCapability);

    return () => {
      finePointer.removeEventListener('change', syncCapability);
      reducedMotion.removeEventListener('change', syncCapability);
    };
  }, []);

  const drawRipples = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      rafRef.current = null;
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      rafRef.current = null;
      return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const nextRipples = [];
    for (const r of ripplesRef.current) {
      r.radius += 2.1;
      r.alpha *= 0.962;

      if (r.alpha > 0.015 && r.radius < r.maxRadius) {
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(223, 195, 141, ${r.alpha * 0.42})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();

        if (r.radius > 16) {
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius - 12, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(182, 234, 214, ${r.alpha * 0.22})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
        nextRipples.push(r);
      }
    }

    ripplesRef.current = nextRipples;

    if (nextRipples.length > 0) {
      rafRef.current = window.requestAnimationFrame(drawRipples);
    } else {
      rafRef.current = null;
    }
  }, []);

  const spawnRipple = useCallback(
    (clientX, clientY, strong = false) => {
      if (!enableRipples || !canUseInteractiveFx) return;

      const now = performance.now();
      if (!strong && now - lastRippleAtRef.current < 140) return;
      lastRippleAtRef.current = now;

      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      const rect = container.getBoundingClientRect();
      const targetWidth = Math.max(1, Math.round(rect.width));
      const targetHeight = Math.max(1, Math.round(rect.height));

      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
      }

      ripplesRef.current.push({
        x: clientX - rect.left,
        y: clientY - rect.top,
        radius: strong ? 8 : 5,
        maxRadius: strong
          ? Math.max(rect.width * 0.34, 150)
          : Math.max(rect.width * 0.2, 95),
        alpha: strong ? 0.78 : 0.42,
      });

      if (ripplesRef.current.length > 6) {
        ripplesRef.current = ripplesRef.current.slice(-6);
      }

      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(drawRipples);
      }
    },
    [canUseInteractiveFx, drawRipples, enableRipples]
  );

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleMouseMove = (event) => {
    if (!canUseInteractiveFx) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const relX = (event.clientX - rect.left) / rect.width;
    const relY = (event.clientY - rect.top) / rect.height;

    setPointer({
      x: (relX - 0.5) * -14,
      y: (relY - 0.5) * -10,
      glowX: relX * 100,
      glowY: relY * 100,
      active: true,
    });
    spawnRipple(event.clientX, event.clientY, false);
  };

  const handleMouseLeave = () => {
    if (!canUseInteractiveFx) return;
    setPointer((prev) => ({ ...prev, x: 0, y: 0, active: false }));
  };

  const handleClick = (event) => {
    spawnRipple(event.clientX, event.clientY, true);
  };

  return (
    <figure className={`group relative ${className}`}>
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        className={`relative w-full overflow-hidden border border-gold-accent/20 bg-emerald-surface ${aspectClass}`}
      >
        {hasError || !src ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-linear-to-br from-[#0F241D] via-[#11241D] to-[#16120F] p-6 text-center">
            <img
              src="/icons/icon-192.png"
              alt="Ipanema Men’s Club"
              className="h-10 w-10 opacity-75 object-contain"
            />
            <p className="font-editorial text-lg text-alabaster">{alt}</p>
          </div>
        ) : (
          <motion.img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            loading={priority ? 'eager' : 'lazy'}
            onError={() => setHasError(true)}
            animate={
              canUseInteractiveFx
                ? {
                    scale: pointer.active ? 1.05 : 1.01,
                    x: pointer.x,
                    y: pointer.y,
                  }
                : undefined
            }
            transition={{
              scale: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
              x: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
              y: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
            }}
            className="h-full w-full object-cover will-change-transform"
          />
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            background:
              lightingMode === 'night'
                ? 'linear-gradient(180deg, rgba(5,12,9,0.12) 0%, rgba(11,23,19,0.22) 55%, rgba(5,12,9,0.72) 100%)'
                : 'linear-gradient(180deg, rgba(242,237,226,0.08) 0%, rgba(201,168,106,0.06) 55%, rgba(11,23,19,0.34) 100%)',
          }}
        />

        {canUseInteractiveFx && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: pointer.active ? 0.5 : 0,
              background: `radial-gradient(420px circle at ${pointer.glowX}% ${pointer.glowY}%, rgba(223, 195, 141, 0.18), transparent 62%)`,
            }}
          />
        )}

        {enableRipples && canUseInteractiveFx && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          />
        )}
      </div>

      {caption && (
        <figcaption className="mt-3 flex items-center justify-between gap-4 text-xs text-[#A7A092]">
          <span className="font-editorial italic text-sm text-[#C8C1B4]">{caption}</span>
          <span className="shrink-0 text-[10px] tracking-[0.18em] text-gold-accent/80 uppercase">
            Ipanema · RJ
          </span>
        </figcaption>
      )}
    </figure>
  );
}