"use client";

import * as React from "react";
import Image from "next/image";
import { useResizeDetector } from "react-resize-detector";
import { cn } from "@/lib/utils";
import type { Photo, TextConfig } from "@/lib/types";
import { DraggableText } from "@/components/draggable-text";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface PhotoEditorProps {
  photo: Photo;
  onConfigChange: (id: string, config: Partial<TextConfig>) => void;
  onDownload: (id: string) => void;
  isProcessing: boolean;
}

export function PhotoEditor({
  photo,
  onConfigChange,
  onDownload,
  isProcessing,
}: PhotoEditorProps) {
  const {
    width: containerWidth,
    height: containerHeight,
    ref: containerRef,
  } = useResizeDetector();
  const [isImageLoading, setIsImageLoading] = React.useState(true);

  const handlePositionChange = React.useCallback(
    (position: { x: number; y: number }) => {
      if (!containerWidth) return;
      const scale = getScale();
      onConfigChange(photo.id, { position: { x: position.x / scale, y: position.y / scale } });
    },
    [onConfigChange, photo.id, containerWidth]
  );
  
  const getScale = () => {
    if (!containerWidth || !containerHeight || !photo.width || !photo.height) return 1;
    const scaleX = containerWidth / photo.width;
    const scaleY = containerHeight / photo.height;
    return Math.min(scaleX, scaleY);
  };
  
  const scale = getScale();
  const imageDisplayWidth = photo.width * scale;
  const imageDisplayHeight = photo.height * scale;

  return (
    <div className="flex flex-col gap-4 w-full h-full items-center justify-center">
      <div
        ref={containerRef}
        className="relative w-full h-full flex items-center justify-center"
      >
        {isImageLoading && <Skeleton className="absolute w-full h-full max-w-4xl rounded-lg" />}
        <div
          className="relative shadow-2xl shadow-primary/20 rounded-lg overflow-hidden"
          style={{ width: imageDisplayWidth, height: imageDisplayHeight }}
        >
          <Image
            src={photo.url}
            alt={photo.name}
            width={photo.width}
            height={photo.height}
            className="object-contain w-full h-full"
            onLoad={() => setIsImageLoading(false)}
            priority
          />
          {!isImageLoading && containerWidth && (
            <DraggableText
              config={photo.config}
              containerRect={containerRef.current?.querySelector('div')?.getBoundingClientRect() ?? null}
              onPositionChange={handlePositionChange}
              scale={scale}
            />
          )}
        </div>
      </div>
      <div className="flex-none">
        <Button
          onClick={() => onDownload(photo.id)}
          disabled={isProcessing}
          size="lg"
        >
          {isProcessing ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Download className="mr-2 h-4 w-4" />
          )}
          Download
        </Button>
      </div>
    </div>
  );
}