"use client";

import * as React from "react";
import {
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import type { TextConfig } from "@/lib/types";
import { Save, Loader2 } from "lucide-react";
import { LogoIcon } from "./icons";

interface SettingsPanelProps {
  config: TextConfig;
  onConfigChange: (config: Partial<TextConfig>) => void;
  onSave: () => void;
  isSaving: boolean;
}

export function SettingsPanel({
  config,
  onConfigChange,
  onSave,
  isSaving,
}: SettingsPanelProps) {
  
  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onConfigChange({ color: e.target.value });
  };
  
  return (
    <>
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-3 text-sidebar-foreground">
          <LogoIcon className="h-7 w-7 text-sidebar-primary" />
          <h2 className="text-lg font-semibold">PhotoStamp</h2>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Global Settings</SidebarGroupLabel>
          <SidebarGroupContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="text-content">Overlay Text</Label>
              <Input
                id="text-content"
                value={config.text}
                onChange={(e) => onConfigChange({ text: e.target.value })}
                className="bg-sidebar-accent border-sidebar-border focus:bg-background"
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="font-size">Font Size</Label>
                <span className="text-sm text-sidebar-foreground/80">{config.fontSize}px</span>
              </div>
              <Slider
                id="font-size"
                min={10}
                max={200}
                step={1}
                value={[config.fontSize]}
                onValueChange={([value]) => onConfigChange({ fontSize: value })}
              />
            </div>
             <div className="space-y-2">
                <Label htmlFor="text-color">Text Color</Label>
                <div className="flex items-center gap-2">
                    <Input
                        id="text-color-picker"
                        type="color"
                        value={config.color}
                        onChange={handleColorChange}
                        className="p-1 h-10 w-14 bg-sidebar-accent border-sidebar-border"
                    />
                     <Input
                        id="text-color-hex"
                        value={config.color}
                        onChange={handleColorChange}
                        className="bg-sidebar-accent border-sidebar-border focus:bg-background"
                    />
                </div>
            </div>
            <div className="space-y-2">
              <Label>Position (X, Y)</Label>
               <div className="flex gap-2">
                <Input
                  type="number"
                  value={Math.round(config.position.x)}
                  onChange={(e) => onConfigChange({ position: { ...config.position, x: Number(e.target.value) } })}
                   className="bg-sidebar-accent border-sidebar-border focus:bg-background"
                />
                <Input
                  type="number"
                  value={Math.round(config.position.y)}
                  onChange={(e) => onConfigChange({ position: { ...config.position, y: Number(e.target.value) } })}
                   className="bg-sidebar-accent border-sidebar-border focus:bg-background"
                />
               </div>
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
       <div className="mt-auto p-4 border-t border-sidebar-border">
          <Button onClick={onSave} disabled={isSaving} className="w-full bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90">
            {isSaving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Save to Cloud
          </Button>
        </div>
    </>
  );
}
