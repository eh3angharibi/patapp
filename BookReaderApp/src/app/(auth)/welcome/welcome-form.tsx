"use client";

import { Loader2 } from "lucide-react";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { completeProfileAction, type WelcomeState } from "./actions";

const FIELD =
  "h-13 rounded-2xl border-transparent bg-surface-sunken px-4 focus-visible:border-primary focus-visible:bg-surface";

export function WelcomeForm() {
  const [state, action, pending] = useActionState<WelcomeState, FormData>(
    completeProfileAction,
    {},
  );

  return (
    <div className="space-y-7">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-black">خوش آمدید</h1>
        <p className="text-sm text-muted-foreground">یک قدم مانده؛ بگویید شما را چه صدا کنیم.</p>
      </div>

      <form action={action} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="name">نام و نام خانوادگی</Label>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            className={FIELD}
            defaultValue={state.name}
            key={state.name}
            autoFocus
            required
            aria-invalid={!!state.errors?.name}
            aria-describedby={state.errors?.name ? "name-error" : undefined}
          />
          {state.errors?.name && <FieldError id="name-error">{state.errors.name}</FieldError>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">
            رمز عبور <span className="font-normal text-muted-foreground">(اختیاری)</span>
          </Label>
          <Input
            id="password"
            name="password"
            type="password"
            dir="ltr"
            autoComplete="new-password"
            className={FIELD}
            aria-invalid={!!state.errors?.password}
            aria-describedby="password-hint"
          />
          {state.errors?.password ? (
            <FieldError id="password-hint">{state.errors.password}</FieldError>
          ) : (
            <p id="password-hint" className="text-xs text-muted-foreground">
              با رمز عبور می‌توانید بدون پیامک هم وارد شوید. حداقل ۸ کاراکتر.
            </p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          className="h-13 w-full rounded-full text-base"
          disabled={pending}
        >
          {pending && <Loader2 className="animate-spin" />}
          شروع مطالعه
        </Button>
      </form>
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} role="alert" className="text-sm font-bold text-danger">
      {children}
    </p>
  );
}
