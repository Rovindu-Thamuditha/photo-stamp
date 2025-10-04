"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { TextConfig } from "@/lib/types";

interface DraggableTextProps {
  config: TextConfig;
  containerRect: DOMRect | null;
  onPositionChange: (position: { x: number; y: number }) => void;
  scale: number;
}

const SNAP_THRESHOLD = 10;

export function DraggableText({
  config,
  containerRect,
  onPositionChange,
  scale,
}: DraggableTextProps) {
  const textRef = React.useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [snapLines, setSnapLines] = React.useState<{
    x: number | null;
    y: number | null;
  }>({ x: null, y: null });
  const pointerOffset = React.useRef({ x: 0, y: 0 });

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!textRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
    const textRect = textRef.current.getBoundingClientRect();
    pointerOffset.current = {
      x: e.clientX - textRect.left,
      y: e.clientY - textRect.top,
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = React.useCallback((e: PointerEvent) => {
      if (!isDragging || !containerRect || !textRef.current) return;

      const textRect = textRef.current.getBoundingClientRect();
      const containerX = containerRect.left;
      const containerY = containerRect.top;

      let newX = e.clientX - containerX - pointerOffset.current.x;
      let newY = e.clientY - containerY - pointerOffset.current.y;
      
      const newSnapLines = { x: null, y: null };

      // Snap logic
      const textCenterX = newX + (textRect.width / 2);
      const textCenterY = newY + (textRect.height / 2);
      const containerCenterX = containerRect.width / 2;
      const containerCenterY = containerRect.height / 2;

      // X-axis snapping
      if (Math.abs(newX) < SNAP_THRESHOLD) { newX = 0; newSnapLines.x = 0; } // Left edge
      if (Math.abs(newX + textRect.width - containerRect.width) < SNAP_THRESHOLD) { newX = containerRect.width - textRect.width; newSnapLines.x = containerRect.width; } // Right edge
      if (Math.abs(textCenterX - containerCenterX) < SNAP_THRESHOLD) { newX = containerCenterX - textRect.width / 2; newSnapLines.x = containerCenterX; } // H-center

      // Y-axis snapping
      if (Math.abs(newY) < SNAP_THRESHOLD) { newY = 0; newSnapLines.y = 0; } // Top edge
      if (Math.abs(newY + textRect.height - containerRect.height) < SNAP_THRESHOLD) { newY = containerRect.height - textRect.height; newSnapLines.y = containerRect.height; } // Bottom edge
      if (Math.abs(textCenterY - containerCenterY) < SNAP_THRESHOLD) { newY = containerCenterY - textRect.height / 2; newSnapLines.y = containerCenterY; } // V-center

      setSnapLines(newSnapLines);
      
      // Clamp position within container
      const clampedX = Math.max(0, Math.min(newX, containerRect.width - textRect.width));
      const clampedY = Math.max(0, Math.min(newY, containerRect.height - textRect.height));

      onPositionChange({ x: clampedX, y: clampedY });
    }, [isDragging, containerRect, onPositionChange]
  );
  
  const handlePointerUp = React.useCallback((e: PointerEvent) => {
    setIsDragging(false);
    setSnapLines({ x: null, y: null });
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  }, []);

  React.useEffect(() => {
    if (isDragging) {
      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
    }
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [isDragging, handlePointerMove, handlePointerUp]);

  const { text, fontSize, color, position } = config;
  
  const textX = position.x ?? 0;
  const textY = position.y ?? 0;

  return (
    <>
      <div
        ref={textRef}
        className={cn(
          "font-overlay absolute cursor-move select-none whitespace-nowrap text-white transition-opacity uppercase",
          isDragging ? "opacity-80" : "opacity-100"
        )}
        style={{
          left: `${textX * scale}px`,
          top: `${textY * scale}px`,
          fontSize: `${fontSize * scale}px`,
          color: color,
          textShadow: `0 0 ${4 * scale}px rgba(0,0,0,0.7)`,
          transform: position.x === null ? 'translateX(-50%)' : 'none',
        }}
        onPointerDown={handlePointerDown}
      >
        {text}
      </div>
      {/* Snap Lines */}
      {snapLines.x !== null && (
        <div
          className="absolute top-0 bottom-0 w-px bg-accent"
          style={{ left: snapLines.x }}
        />
      )}
      {snapLines.y !== null && (
        <div
          className="absolute left-0 right-0 h-px bg-accent"
          style={{ top: snapLines.y }}
        />
      )}
    </>
  );
}