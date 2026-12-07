import "server-only";
import { notFound } from "next/navigation";
import { AdminRuleError, NotFoundError } from "@/server/services/admin/errors";

/** What admin form actions return to the page. */
export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
};

/** Turns rule errors into a message for the form; anything else propagates. */
export function toFormState(err: unknown): FormState {
  if (err instanceof AdminRuleError) {
    return err.field ? { errors: { [err.field]: err.message } } : { message: err.message };
  }
  if (err instanceof NotFoundError) notFound();
  throw err;
}
