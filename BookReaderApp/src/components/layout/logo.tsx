import { BookOpen } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 font-bold", className)}>
      <span className="grid size-9 place-items-center rounded-md bg-primary text-primary-foreground">
        <BookOpen className="size-5" />
      </span>
      <span className="text-lg">روشن راه مدیران</span>
    </Link>
  );
}
