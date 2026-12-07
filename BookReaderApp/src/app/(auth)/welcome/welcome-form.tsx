"use client";

import { Loader2 } from "lucide-react";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { completeProfileAction, type WelcomeState } from "./actions";

export function WelcomeForm() {
  const [state, action, pending] = useActionState<WelcomeState, FormData>(
    completeProfileAction,
    {},
  );

  return (
    <Card className="space-y-6 p-6 shadow-float sm:p-7">
      <div className="space-y-1.5 text-center">
        <h1 className="text-xl font-bold">خوش آمدید 🌱</h1>
        <p className="text-sm text-muted-foreground">برای شروع، نام خود را وارد کنید.</p>
      </div>

      <form action={action} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="name">نام و نام خانوادگی</Label>
          <Input
            id="name"
            name="name"
            autoComplete="name"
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

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          شروع مطالعه
        </Button>
      </form>
    </Card>
  );
}

function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} role="alert" className="text-sm font-bold text-danger-600 dark:text-danger-400">
      {children}
    </p>
  );
}
