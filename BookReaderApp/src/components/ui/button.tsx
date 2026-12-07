import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Buttons. Filled variants are "tactile": they sit on a darker edge and press down.
 * - primary  (growth)  the one main action on a screen: continue, start, submit
 * - accent   (insight) secondary emphasis: read summary, explore
 * - secondary          neutral raised button
 * - soft / ghost / link  low emphasis
 * - danger             destructive
 */
export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 font-bold whitespace-nowrap select-none disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "tactile bg-primary text-primary-foreground [--edge:var(--color-primary-edge)]",
        accent: "tactile bg-accent text-white [--edge:var(--color-accent-edge)]",
        secondary:
          "tactile border-2 border-border bg-surface text-foreground [--edge:var(--color-border)]",
        danger: "tactile bg-danger-600 text-white [--edge:var(--color-danger-700)]",
        soft: "bg-primary-soft text-primary-soft-foreground transition-colors hover:brightness-95",
        ghost: "text-foreground transition-colors hover:bg-surface-sunken",
        link: "text-accent underline-offset-4 hover:underline dark:text-insight-300",
      },
      size: {
        sm: "h-9 rounded-lg px-3 text-sm [&_svg]:size-4",
        md: "h-12 rounded-xl px-5 text-[0.95rem]",
        lg: "h-14 rounded-2xl px-7 text-base",
        icon: "size-11 rounded-xl",
      },
    },
    compoundVariants: [{ variant: "link", class: "h-auto px-0" }],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = ComponentProps<"button"> & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  );
}
