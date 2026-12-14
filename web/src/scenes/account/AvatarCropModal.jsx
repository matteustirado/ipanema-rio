import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, Loader2, ZoomIn, ZoomOut, X } from 'lucide-react';
import { exportCroppedAvatarBlob } from '../../utils/avatarValidator';

const VIEWPORT_SIZE = 264;
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

export function AvatarCropModal({ file, copy, onCancel, onSaveBlob }) {
  const imageRef = useRef(null);
  const dragRef = useRef(null);

  const [objectUrl, setObjectUrl] = useState('');
  const [naturalSize, setNaturalSize] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (!file) return undefined;
    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    setNaturalSize(null);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setSaveError('');

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !isSaving) {
        event.stopImmediatePropagation();
        onCancel?.();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isSaving, onCancel]);

  const baseScale = naturalSize
    ? VIEWPORT_SIZE / Math.min(naturalSize.width, naturalSize.height)
    : 1;

  const clampOffset = useCallback(
    (nextX, nextY, nextZoom) => {
      if (!naturalSize) return { x: 0, y: 0 };
      const renderedW = naturalSize.width * baseScale * nextZoom;
      const renderedH = naturalSize.height * baseScale * nextZoom;
      const maxX = Math.max(0, (renderedW - VIEWPORT_SIZE) / 2);
      const maxY = Math.max(0, (renderedH - VIEWPORT_SIZE) / 2);

      return {
        x: Math.max(-maxX, Math.min(maxX, nextX)),
        y: Math.max(-maxY, Math.min(maxY, nextY)),
      };
    },
    [naturalSize, baseScale]
  );

  const handleZoomChange = (nextZoom) => {
    const clampedZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZoom));
    setZoom(clampedZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, clampedZoom));
  };

  const handlePointerDown = (event) => {
    if (!naturalSize || isSaving) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const handlePointerMove = (event) => {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) return;
    const dx = event.clientX - dragRef.current.startX;
    const dy = event.clientY - dragRef.current.startY;
    setOffset(
      clampOffset(
        dragRef.current.originX + dx,
        dragRef.current.originY + dy,
        zoom
      )
    );
  };

  const handlePointerUp = (event) => {
    if (dragRef.current && dragRef.current.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  };

  const handleConfirm = async () => {
    if (!imageRef.current || !naturalSize || isSaving) return;
    setSaveError('');
    setIsSaving(true);

    try {
      const { blob, filename } = await exportCroppedAvatarBlob({
        imageElement: imageRef.current,
        viewportSize: VIEWPORT_SIZE,
        baseScale,
        zoom,
        offsetX: offset.x,
        offsetY: offset.y,
      });
      await onSaveBlob(blob, filename);
    } catch (err) {
      setSaveError(err?.message || copy.errorFallback);
      setIsSaving(false);
    }
  };

  const renderedWidth = naturalSize ? naturalSize.width * baseScale * zoom : 0;
  const renderedHeight = naturalSize ? naturalSize.height * baseScale * zoom : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="avatar-crop-title"
      onClick={() => {
        if (!isSaving) onCancel?.();
      }}
      className="fixed inset-0 z-110 flex items-center justify-center bg-[#030806]/86 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="panel-glass w-full max-w-sm overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-alabaster/10 bg-[#07120E]/92 px-5 py-3.5">
          <h3
            id="avatar-crop-title"
            className="font-editorial text-xl text-alabaster-bright"
          >
            {copy.title}
          </h3>
          <button
            type="button"
            disabled={isSaving}
            onClick={onCancel}
            aria-label={copy.closeAria}
            className="flex h-8 w-8 items-center justify-center border border-alabaster/16 bg-[#0A1712] text-[#C8C1B4] transition-colors hover:border-gold-accent hover:text-gold-soft cursor-pointer disabled:opacity-40"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <p className="text-center text-[11.5px] leading-relaxed text-[#A7A092]">
            {copy.hint}
          </p>

          <div className="flex justify-center">
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ width: VIEWPORT_SIZE, height: VIEWPORT_SIZE }}
              className="relative overflow-hidden border border-gold-accent/45 bg-emerald-canvas touch-none select-none cursor-grab active:cursor-grabbing"
            >
              {objectUrl && (
                <img
                  ref={imageRef}
                  src={objectUrl}
                  alt=""
                  draggable={false}
                  onLoad={(event) => {
                    const img = event.currentTarget;
                    setNaturalSize({
                      width: img.naturalWidth,
                      height: img.naturalHeight,
                    });
                  }}
                  style={
                    naturalSize
                      ? {
                          width: `${renderedWidth}px`,
                          height: `${renderedHeight}px`,
                          left: `${VIEWPORT_SIZE / 2 - renderedWidth / 2 + offset.x}px`,
                          top: `${VIEWPORT_SIZE / 2 - renderedHeight / 2 + offset.y}px`,
                        }
                      : { opacity: 0 }
                  }
                  className="pointer-events-none absolute max-w-none"
                />
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-gold-soft/85 shadow-[0_0_0_999px_rgba(5,12,9,0.58)]"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={isSaving || zoom <= MIN_ZOOM}
              onClick={() => handleZoomChange(zoom - 0.15)}
              aria-label={copy.zoomLabel}
              className="flex h-8 w-8 shrink-0 items-center justify-center border border-alabaster/16 bg-[#07120E] text-[#C8C1B4] hover:border-gold-accent hover:text-gold-soft disabled:opacity-35 cursor-pointer"
            >
              <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <input
              type="range"
              aria-label={copy.zoomLabel}
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step={0.02}
              value={zoom}
              disabled={isSaving}
              onChange={(event) => handleZoomChange(Number(event.target.value))}
              className="flex-1 accent-gold-accent cursor-pointer"
            />

            <button
              type="button"
              disabled={isSaving || zoom >= MAX_ZOOM}
              onClick={() => handleZoomChange(zoom + 0.15)}
              aria-label={copy.zoomLabel}
              className="flex h-8 w-8 shrink-0 items-center justify-center border border-alabaster/16 bg-[#07120E] text-[#C8C1B4] hover:border-gold-accent hover:text-gold-soft disabled:opacity-35 cursor-pointer"
            >
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {saveError && (
            <p
              role="alert"
              className="flex items-center gap-1.5 text-xs text-danger-soft"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{saveError}</span>
            </p>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              disabled={isSaving}
              onClick={onCancel}
              className="button-glass h-10 min-h-0 justify-center py-0 text-xs uppercase"
            >
              {copy.cancel}
            </button>

            <button
              type="button"
              disabled={isSaving || !naturalSize}
              onClick={handleConfirm}
              className="btn-gold h-10 min-h-0 justify-center py-0 text-xs"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>{copy.saving}</span>
                </>
              ) : (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.confirm}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}