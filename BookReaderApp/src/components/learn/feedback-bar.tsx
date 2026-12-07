import { CircleCheck, CircleX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Answer feedback that slides up after checking a quiz answer. */
export function FeedbackBar({
  correct,
  message,
  detail,
  onContinue,
}: {
  correct: boolean;
  message: string;
  detail?: string;
  onContinue?: () => void;
}) {
  return (
    <div
      role="status"
      className={cn(
        "animate-rise rounded-2xl p-4 sm:p-5",
        correct
          ? "bg-growth-100 text-growth-900 dark:bg-growth-900/50 dark:text-growth-100"
          : "bg-danger-100 text-danger-900 dark:bg-danger-900/50 dark:text-danger-100",
      )}
    >
      <div className="flex items-start gap-3">
        {correct ? (
          <CircleCheck className="size-8 shrink-0 fill-growth-500 text-white" />
        ) : (
          <CircleX className="size-8 shrink-0 fill-danger-500 text-white" />
        )}
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-lg font-black">{message}</p>
          {detail && <p className="text-sm opacity-90">{detail}</p>}
        </div>
      </div>
      <Button
        variant={correct ? "primary" : "danger"}
        size="lg"
        className="mt-4 w-full"
        onClick={onContinue}
      >
        ادامه
      </Button>
    </div>
  );
}
