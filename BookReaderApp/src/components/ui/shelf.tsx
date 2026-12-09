"use client";

import { useRef, type ReactNode } from "react";

/**
 * A horizontal shelf. Phones swipe it; with a mouse it can be dragged.
 * Works in RTL, where scrollLeft runs from 0 towards negative values.
 */
export function Shelf({
  children,
  className,
  label,
}: {
  children: ReactNode;
  /** Classes for the scrolling list (layout, gaps, bleed). */
  className?: string;
  label?: string;
}) {
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);

  return (
    <ul
      aria-label={label}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.x;
        if (!d.moved && Math.abs(dx) < 5) return;
        if (!d.moved) {
          d.moved = true;
          // Snapping fights a drag; turn it off until the drag ends.
          e.currentTarget.style.scrollSnapType = "none";
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        e.currentTarget.scrollLeft = d.left - dx;
      }}
      onPointerUp={(e) => {
        e.currentTarget.style.scrollSnapType = "";
        // keep `moved` until the click that follows this pointerup is swallowed
        if (drag.current && !drag.current.moved) drag.current = null;
      }}
      onClickCapture={(e) => {
        // A drag is not a tap: don't open the item under the cursor.
        if (drag.current?.moved) {
          e.preventDefault();
          e.stopPropagation();
        }
        drag.current = null;
      }}
      onDragStart={(e) => e.preventDefault()}
      className={className}
    >
      {children}
    </ul>
  );
}
