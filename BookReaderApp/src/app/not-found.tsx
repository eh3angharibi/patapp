import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div className="space-y-4">
        <p className="text-6xl font-black text-primary">۴۰۴</p>
        <h1 className="text-xl font-bold">صفحه پیدا نشد</h1>
        <p className="text-muted-foreground">
          آدرسی که وارد کرده‌اید وجود ندارد یا جابه‌جا شده است.
        </p>
        <Link href="/" className={buttonVariants()}>
          بازگشت به خانه
        </Link>
      </div>
    </main>
  );
}
