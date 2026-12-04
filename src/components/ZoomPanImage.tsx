import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';

interface ZoomPanImageProps {
  src: string;
  alt: string;
  externalRotation?: number;
  onRotationChange?: (deg: number) => void;
  showInlineControls?: boolean;
}

const MIN_SCALE = 1;
const MAX_SCALE = 5;

export const ZoomPanImage: React.FC<ZoomPanImageProps> = ({
  src,
  alt,
  externalRotation,
  onRotationChange,
  showInlineControls = true,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [internalRot, setInternalRot] = useState(0);
  const [dragging, setDragging] = useState(false);

  const dragStartRef = useRef({ x: 0, y: 0, posX: 0, posY: 0 });
  const pinchRef = useRef<{ dist: number; scale: number } | null>(null);

  const rotation = externalRotation !== undefined ? externalRotation : internalRot;

  // Reset zoom & position whenever image src changes
  useEffect(() => {
    setScale(1);
    setPos({ x: 0, y: 0 });
    setInternalRot(0);
  }, [src]);

  const clampScale = (s: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, Number(s.toFixed(2))));

  const zoomBy = (delta: number) => {
    setScale((prev) => {
      const next = clampScale(prev + delta);
      if (next <= 1) setPos({ x: 0, y: 0 });
      return next;
    });
  };

  const resetView = () => {
    setScale(1);
    setPos({ x: 0, y: 0 });
  };

  const rotate90 = () => {
    const next = (rotation + 90) % 360;
    if (onRotationChange) onRotationChange(next);
    else setInternalRot(next);
  };

  // Mouse wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 0.35 : -0.35;
    zoomBy(factor);
  };

  // Pointer drag to pan
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return; // handled by touch events for pinch+pan
    if (scale <= 1) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, posX: pos.x, posY: pos.y };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPos({ x: dragStartRef.current.posX + dx, y: dragStartRef.current.posY + dy });
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  // Touch pinch-to-zoom & single-finger pan
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      pinchRef.current = { dist, scale };
    } else if (e.touches.length === 1 && scale > 1) {
      setDragging(true);
      dragStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        posX: pos.x,
        posY: pos.y,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const next = clampScale((dist / pinchRef.current.dist) * pinchRef.current.scale);
      setScale(next);
      if (next <= 1) setPos({ x: 0, y: 0 });
    } else if (e.touches.length === 1 && dragging && scale > 1) {
      const dx = e.touches[0].clientX - dragStartRef.current.x;
      const dy = e.touches[0].clientY - dragStartRef.current.y;
      setPos({ x: dragStartRef.current.posX + dx, y: dragStartRef.current.posY + dy });
    }
  };

  const handleTouchEnd = () => {
    pinchRef.current = null;
    setDragging(false);
  };

  const handleDoubleClick = () => {
    if (scale > 1) {
      resetView();
    } else {
      setScale(2.2);
    }
  };

  return (
    <div
      ref={containerRef}
      className="zoompan-stage"
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onDoubleClick={handleDoubleClick}
      style={{
        cursor: scale > 1 ? (dragging ? 'grabbing' : 'grab') : 'zoom-in',
      }}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="zoompan-img"
        style={{
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${scale}) rotate(${rotation}deg)`,
          transition: dragging ? 'none' : 'transform 0.16s ease-out',
        }}
      />

      {showInlineControls && (
        <div
          className="zoompan-controls"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            className="lb-btn"
            onClick={() => zoomBy(-0.5)}
            disabled={scale <= MIN_SCALE}
            title="Alejar"
          >
            <ZoomOut size={15} />
          </button>
          <span className="zoompan-pct">{Math.round(scale * 100)}%</span>
          <button
            className="lb-btn"
            onClick={() => zoomBy(0.5)}
            disabled={scale >= MAX_SCALE}
            title="Acercar"
          >
            <ZoomIn size={15} />
          </button>
          {scale > 1 && (
            <button className="lb-btn" onClick={resetView} title="Encuadrar al 100%">
              <Maximize2 size={14} /> 100%
            </button>
          )}
          <button className="lb-btn" onClick={rotate90} title="Girar 90°">
            <RotateCw size={14} /> Girar
          </button>
        </div>
      )}
    </div>
  );
};
