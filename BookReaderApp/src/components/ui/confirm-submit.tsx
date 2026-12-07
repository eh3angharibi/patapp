"use client";

import type { MouseEvent } from "react";
import type { ButtonProps } from "./button";
import { SubmitButton } from "./submit-button";

/** Submit button that asks first; for destructive actions. */
export function ConfirmSubmit({ message, onClick, ...props }: ButtonProps & { message: string }) {
  return (
    <SubmitButton
      {...props}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        if (!window.confirm(message)) e.preventDefault();
        else onClick?.(e);
      }}
    />
  );
}
