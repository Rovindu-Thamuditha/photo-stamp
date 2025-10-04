import * as React from "react";
import { LogoIcon } from "@/components/icons";

export function AppHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header className="flex h-16 items-center justify-between border-b bg-card px-4 md:px-6 flex-none">
      <div className="flex items-center gap-3">
        <LogoIcon className="h-7 w-7 text-primary" />
        <h1 className="text-lg font-semibold text-foreground">PhotoStamp</h1>
      </div>
      {children}
    </header>
  );
}
