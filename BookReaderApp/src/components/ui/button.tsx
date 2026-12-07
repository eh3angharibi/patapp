import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Buttons. Calm and solid; one `primary` per screen.
 * - primary    navy, the main action: continue, start, save
 * - secondary  outlined neutral
 * - soft       tinted navy, for secondary emphasis
 * - ghost / link  low emphasis
 * - danger     destructive
 */
const buttonBase = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 font-bold whitespace-nowrap transition-colors select-none disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-[1.125rem] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover active:translate-y-px",
        secondary:
          "border border-border-strong bg-surface text-foreground hover:bg-surface-sunken active:translate-y-px",
        soft: "bg-primary-soft text-primary-soft-foreground hover:brightness-95",
        danger: "bg-danger text-white hover:brightness-95 dark:text-background",
        ghost: "text-foreground hover:bg-surface-sunken",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-9 rounded-md px-3 text-sm [&_svg]:size-4",
        md: "h-11 rounded-lg px-5 text-[0.95rem]",
        lg: "h-12 rounded-lg px-6 text-base",
        icon: "size-11 rounded-lg",
      },
    },
    compoundVariants: [{ variant: "link", class: "h-auto px-0" }],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

/** Class names for a button; a `className` passed in wins over the variant's (e.g. `rounded-full`). */
export const buttonVariants = (...args: Parameters<typeof buttonBase>) => cn(buttonBase(...args));

export type ButtonProps = ComponentProps<"button"> & VariantProps<typeof buttonBase>;

export function Button({ className, variant, size, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  );
}
