"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ThemeToggle({
  withLabel = false,
  className,
}: {
  withLabel?: boolean;
  className?: string;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  // The theme is unknown during SSR: nothing rendered may depend on it, so the
  // label is fixed and CSS (the `dark` class) picks the icon.
  return (
    <Button
      variant="ghost"
      size={withLabel ? "md" : "icon"}
      aria-label="تغییر حالت روشن و تاریک"
      className={cn(withLabel && "w-full justify-start text-muted-foreground", className)}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Sun className="hidden dark:block" />
      <Moon className="dark:hidden" />
      {withLabel && <span>حالت روشن / تاریک</span>}
    </Button>
  );
}
