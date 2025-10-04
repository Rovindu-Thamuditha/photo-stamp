"use client";

import * as React from "react";
import { Upload } from "lucide-react";

interface PhotoUploaderProps {
  onUpload: (files: FileList) => void;
}

export function PhotoUploader({ onUpload }: PhotoUploaderProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      onUpload(e.target.files);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      onUpload(e.dataTransfer.files);
    }
  };

  return (
    <div
      className={`flex flex-col items-center justify-center space-y-4 rounded-lg border-2 border-dashed p-12 text-center transition-colors ${
        isDragging ? "border-primary bg-primary/10" : "border-border"
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
      <Upload className="h-12 w-12 text-muted-foreground" />
      <div className="space-y-1">
        <p className="font-semibold">Drag & drop photos here</p>
        <p className="text-sm text-muted-foreground">or click to browse</p>
      </div>
    </div>
  );
}
