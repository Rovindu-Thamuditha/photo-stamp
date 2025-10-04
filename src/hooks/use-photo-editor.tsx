"use client";

import * as React from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { ref, uploadString, getDownloadURL } from "firebase/storage";
import { useToast } from "@/hooks/use-toast";
import { db, storage } from "@/lib/firebase";
import type { Photo, TextConfig } from "@/lib/types";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { ToastAction } from "@/components/ui/toast";

const FIRESTORE_CONFIG_PATH = "configurations/global";

const DEFAULT_TEXT_CONFIG: TextConfig = {
  text: "RahulaCollege",
  fontSize: 48,
  color: "#FFFFFF",
  position: { x: null, y: null }, // Centered by default
};

export function usePhotoEditor() {
  const [photos, setPhotos] = React.useState<Photo[]>([]);
  const [activePhotoId, setActivePhotoId] = React.useState<string | null>(null);
  const [globalTextConfig, setGlobalTextConfig] = React.useState<TextConfig>(DEFAULT_TEXT_CONFIG);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const { toast } = useToast();

  React.useEffect(() => {
    const loadConfig = async () => {
      try {
        const docRef = doc(db, FIRESTORE_CONFIG_PATH);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const loadedConfig = docSnap.data() as TextConfig;
          setGlobalTextConfig(loadedConfig);
          // Apply loaded config to existing photos if any
          setPhotos(prevPhotos => 
            prevPhotos.map(p => ({...p, config: loadedConfig}))
          );
        }
      } catch (error) {
        console.error("Failed to load config from Firebase:", error);
        toast({
          variant: "destructive",
          title: "Load Failed",
          description: "Could not load saved configuration.",
        });
      }
    };
    loadConfig();
  }, [toast]);
  
  const getTextConfigForPhoto = (photo: Photo): TextConfig => {
    const config = { ...photo.config };
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return config;

    ctx.font = `${config.fontSize}px Orbitron`;
    const textMetrics = ctx.measureText(config.text.toUpperCase());
    const textWidth = textMetrics.width;

    if (config.position.x === null) {
      config.position.x = (photo.width - textWidth) / 2;
    }
    if (config.position.y === null) {
      config.position.y = photo.height - config.fontSize - 30;
    }
    return config;
  }

  const handlePhotoUpload = React.useCallback(
    (files: FileList) => {
      const newPhotos: Promise<Photo>[] = Array.from(files).map(
        (file) =>
          new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
              const img = new Image();
              img.onload = () => {
                resolve({
                  id: `${file.name}-${Date.now()}`,
                  name: file.name,
                  url: e.target?.result as string,
                  config: { ...globalTextConfig },
                  width: img.width,
                  height: img.height,
                });
              };
              img.onerror = reject;
              img.src = e.target?.result as string;
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
          })
      );

      Promise.all(newPhotos).then((photoResults) => {
        setPhotos(photoResults);
        if (photoResults.length > 0) {
          setActivePhotoId(photoResults[0].id);
        }
      });
    },
    [globalTextConfig]
  );
  
  const handleUseSample = React.useCallback(async () => {
    setIsProcessing(true);
    try {
      const samplePhotos: Photo[] = await Promise.all(
        PlaceHolderImages.map(async (placeholder) => {
          const response = await fetch(placeholder.imageUrl);
          const blob = await response.blob();
          const url = URL.createObjectURL(blob);
          const img = new Image();
          
          await new Promise<void>((resolve, reject) => {
            img.onload = () => resolve();
            img.onerror = reject;
            img.src = url;
          });

          return {
            id: placeholder.id,
            name: placeholder.description,
            url: url,
            config: { ...globalTextConfig },
            width: img.width,
            height: img.height,
          };
        })
      );
      setPhotos(samplePhotos);
      if (samplePhotos.length > 0) {
        setActivePhotoId(samplePhotos[0].id);
      }
    } catch(error) {
      console.error("Failed to load sample images", error);
      toast({
          variant: "destructive",
          title: "Sample Load Failed",
          description: "Could not load sample images.",
        });
    } finally {
      setIsProcessing(false);
    }
  }, [globalTextConfig, toast]);


  const handleSelectPhoto = (id: string) => {
    setActivePhotoId(id);
  };

  const handleUpdateGlobalConfig = (newConfig: Partial<TextConfig>) => {
    // When text changes, keep the position, otherwise use default null position
    const position = newConfig.text ? globalTextConfig.position : { x: null, y: null };
    const updatedConfig = { ...globalTextConfig, ...newConfig, position };

    setGlobalTextConfig(updatedConfig);
    setPhotos((prevPhotos) =>
      prevPhotos.map((photo) => ({ ...photo, config: updatedConfig }))
    );
  };

  const handleUpdatePhotoConfig = (id: string, newConfig: Partial<TextConfig>) => {
    setPhotos((prevPhotos) =>
      prevPhotos.map((photo) =>
        photo.id === id ? { ...photo, config: { ...photo.config, ...newConfig } } : photo
      )
    );
    // When position is updated on one photo, apply it globally
    if (newConfig.position) {
       setGlobalTextConfig(prev => ({...prev, position: newConfig.position!}));
       setPhotos((prevPhotos) =>
        prevPhotos.map((p) => ({ ...p, config: {...p.config, position: newConfig.position!} }))
      );
    }
  };

  const handleSaveConfig = async () => {
    setIsProcessing(true);
    try {
      await setDoc(doc(db, FIRESTORE_CONFIG_PATH), globalTextConfig);
      toast({
        title: "Configuration Saved",
        description: "Your settings have been saved to the cloud.",
      });
    } catch (error) {
      console.error("Failed to save config:", error);
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: "Could not save configuration. Check console for details.",
      });
    } finally {
      setIsProcessing(false);
    }
  };
  
  const processImage = (photo: Photo): Promise<string> => {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      canvas.width = photo.width;
      canvas.height = photo.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject('Canvas context not available');

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = async () => {
        ctx.drawImage(img, 0, 0);

        await document.fonts.ready;

        const { text, fontSize, color, position } = getTextConfigForPhoto(photo);
        
        ctx.fillStyle = color;
        ctx.font = `${fontSize}px Orbitron`;
        ctx.textBaseline = 'top';
        ctx.shadowColor = "rgba(0,0,0,0.7)";
        ctx.shadowBlur = 4;
        ctx.fillText(text.toUpperCase(), position.x!, position.y!);
        
        resolve(canvas.toDataURL('image/jpeg'));
      };
      img.onerror = reject;
      img.src = photo.url;
    });
  };

  const handleDownloadPhoto = async (id: string) => {
    const photo = photos.find((p) => p.id === id);
    if (!photo) return;

    setIsProcessing(true);
    try {
      const dataUrl = await processImage(photo);
      
      // Trigger download
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `edited-${photo.name}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      // Upload to Firebase Storage
      const storageRef = ref(storage, `edited_photos/${photo.name}-${Date.now()}.jpg`);
      await uploadString(storageRef, dataUrl, 'data_url');
      const downloadURL = await getDownloadURL(storageRef);

      toast({
        title: "Success!",
        description: `Photo processed and saved to cloud.`,
        action: (
          <ToastAction altText="View" asChild>
            <a href={downloadURL} target="_blank" rel="noopener noreferrer">
              View
            </a>
          </ToastAction>
        ),
      });

    } catch (error) {
      console.error("Failed to process photo:", error);
      toast({
        variant: "destructive",
        title: "Processing Failed",
        description: "Could not process the photo.",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const activePhoto = photos.find((p) => p.id === activePhotoId);
  const finalActivePhoto = activePhoto ? {...activePhoto, config: getTextConfigForPhoto(activePhoto) } : undefined;

  return {
    photos: photos.map(p => ({...p, config: getTextConfigForPhoto(p)})),
    activePhoto: finalActivePhoto,
    globalTextConfig,
    isProcessing,
    handlePhotoUpload,
    handleUseSample,
    handleSelectPhoto,
    handleUpdateGlobalConfig,
    handleUpdatePhotoConfig,
    handleSaveConfig,
    handleDownloadPhoto,
  };
}