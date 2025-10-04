
"use client";

import * as React from "react";
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppHeader } from "@/components/app-header";
import { SettingsPanel } from "@/components/settings-panel";
import { PhotoUploader } from "@/components/photo-uploader";
import { PhotoGallery } from "@/components/photo-gallery";
import { PhotoEditor } from "@/components/photo-editor";
import { usePhotoEditor } from "@/hooks/use-photo-editor.tsx";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Settings } from "lucide-react";

export default function Home() {
  const {
    photos,
    activePhoto,
    globalTextConfig,
    isProcessing,
    handlePhotoUpload,
    handleSelectPhoto,
    handleUpdateGlobalConfig,
    handleUpdatePhotoConfig,
    handleSaveConfig,
    handleDownloadPhoto,
    handleUseSample,
  } = usePhotoEditor();

  const hasPhotos = photos.length > 0;

  return (
    <SidebarProvider>
      <SidebarInset>
        <div className="flex flex-col h-dvh bg-background/95">
          <AppHeader>
            {hasPhotos && (
              <SidebarTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Settings className="h-5 w-5" />
                  <span className="sr-only">Toggle settings</span>
                </Button>
              </SidebarTrigger>
            )}
          </AppHeader>
          <main className="flex-1 overflow-auto p-4 md:p-6">
            {!hasPhotos ? (
              <div className="flex items-center justify-center h-full">
                <Card className="w-full max-w-lg text-center">
                  <CardContent className="p-8 space-y-6">
                    <PhotoUploader onUpload={handlePhotoUpload} />
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-card px-2 text-muted-foreground">
                          Or
                        </span>
                      </div>
                    </div>
                    <Button variant="outline" onClick={handleUseSample} disabled={isProcessing}>
                      {isProcessing ? "Loading..." : "Use Sample Images"}
                    </Button>
                     <p className="text-xs text-muted-foreground">
                      Try the editor with some sample images.
                    </p>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="flex flex-col gap-6 h-full">
                <div className="flex-1 flex items-center justify-center min-h-0">
                  {activePhoto && (
                    <PhotoEditor
                      key={activePhoto.id}
                      photo={activePhoto}
                      onConfigChange={handleUpdatePhotoConfig}
                      onDownload={handleDownloadPhoto}
                      isProcessing={isProcessing}
                    />
                  )}
                </div>
                <div className="flex-none">
                  <PhotoGallery
                    photos={photos}
                    activePhotoId={activePhoto?.id}
                    onSelectPhoto={handleSelectPhoto}
                  />
                </div>
              </div>
            )}
          </main>
        </div>
      </SidebarInset>
       {hasPhotos && (
        <Sidebar side="right" className="transition-all duration-300">
          <SettingsPanel
            config={globalTextConfig}
            onConfigChange={handleUpdateGlobalConfig}
            onSave={handleSaveConfig}
            isSaving={isProcessing}
          />
        </Sidebar>
      )}
    </SidebarProvider>
  );
}
