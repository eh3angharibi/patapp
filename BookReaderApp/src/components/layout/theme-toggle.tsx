"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  // The theme is unknown during SSR, so nothing rendered here may depend on it:
  // the label is fixed and CSS (the `dark` class) picks which icon shows.
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="تغییر حالت روشن و تاریک"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Sun className="hidden dark:block" />
      <Moon className="dark:hidden" />
    </Button>
  );
}
