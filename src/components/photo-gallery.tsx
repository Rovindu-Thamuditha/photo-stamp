"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Photo } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

interface PhotoGalleryProps {
  photos: Photo[];
  activePhotoId?: string;
  onSelectPhoto: (id: string) => void;
}

export function PhotoGallery({
  photos,
  activePhotoId,
  onSelectPhoto,
}: PhotoGalleryProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex w-max space-x-4">
            {photos.map((photo) => (
              <button
                key={photo.id}
                onClick={() => onSelectPhoto(photo.id)}
                className={cn(
                  "relative h-24 w-24 shrink-0 rounded-md overflow-hidden ring-offset-background ring-offset-2 focus:outline-none focus:ring-2 focus:ring-ring",
                  activePhotoId === photo.id && "ring-2 ring-primary"
                )}
                aria-label={`Select image ${photo.name}`}
              >
                <Image
                  src={photo.url}
                  alt={photo.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 10vw, 100px"
                />
                <div className="absolute inset-0 bg-black/20 hover:bg-black/0 transition-colors" />
              </button>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
