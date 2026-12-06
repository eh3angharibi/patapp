"use client";

import { Button } from "@/components/ui/button";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div className="space-y-4">
        <h1 className="text-xl font-bold">مشکلی پیش آمد</h1>
        <p className="text-muted-foreground">لطفاً دوباره تلاش کنید.</p>
        <Button onClick={reset}>تلاش دوباره</Button>
      </div>
    </main>
  );
}
