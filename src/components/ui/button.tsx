import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-all duration-300 ease-out outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Standard blue-violet gradient
        default:
          "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/20 hover:brightness-110",

        // Rich CareerAI primary gradient
        primary:
          "bg-[linear-gradient(128deg,#1D4ED8_0%,#087568_34%,#5B21B6_100%)] text-white shadow-md shadow-blue-900/15 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-900/25 hover:brightness-110",

        outline:
          "border-border bg-background text-foreground hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 dark:hover:border-blue-500 dark:hover:bg-blue-950/40 dark:hover:text-blue-300",

        secondary:
          "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/50",

        ghost:
          "text-foreground hover:bg-muted hover:text-blue-600 dark:hover:text-blue-400",

        destructive:
          "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 hover:border-red-300 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/70",

        link:
          "text-blue-600 underline-offset-4 hover:text-violet-600 hover:underline dark:text-blue-400 dark:hover:text-violet-400",
      },

      size: {
        default: "h-9 gap-2 px-4 py-2",
        xs: "h-6 gap-1 rounded-lg px-2 text-xs",
        sm: "h-8 gap-1.5 rounded-lg px-3 text-xs",
        lg: "h-11 gap-2 rounded-xl px-6 text-base",
        icon: "size-9",
        "icon-xs": "size-6 rounded-md",
        "icon-sm": "size-8 rounded-lg",
        "icon-lg": "size-11 rounded-xl",
      },
    },

    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };