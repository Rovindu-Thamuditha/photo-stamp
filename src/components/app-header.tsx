import * as React from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { LogoIcon } from "@/components/icons";
import { Settings } from "lucide-react";

export function AppHeader() {
  return (
    <header className="flex h-16 items-center justify-between border-b bg-card px-4 md:px-6 flex-none">
      <div className="flex items-center gap-3">
        <LogoIcon className="h-7 w-7 text-primary" />
        <h1 className="text-lg font-semibold text-foreground">PhotoStamp</h1>
      </div>
      <SidebarTrigger asChild>
        <Button variant="ghost" size="icon">
          <Settings className="h-5 w-5" />
          <span className="sr-only">Toggle settings</span>
        </Button>
      </SidebarTrigger>
    </header>
  );
}
