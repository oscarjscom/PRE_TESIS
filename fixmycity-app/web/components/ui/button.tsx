import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-xs font-extrabold uppercase tracking-wider cursor-pointer transition-[color,background-color,box-shadow] disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border-2 border-ink bg-gradient-to-r from-signal to-navy text-primary-foreground shadow-[3px_3px_0_0_var(--color-tech-3)] hover:from-tech-1 hover:to-signal hover:shadow-[5px_5px_0_0_var(--color-tech-3)] active:shadow-none",
        destructive:
          "border-2 border-ink bg-destructive text-destructive-foreground shadow-[3px_3px_0_0_var(--color-ink)] hover:brightness-110 active:shadow-none",
        outline:
          "border-2 border-ink bg-background text-foreground shadow-[3px_3px_0_0_var(--color-tech-1)] hover:bg-tech-3 hover:text-ink hover:shadow-[5px_5px_0_0_var(--color-tech-1)] active:shadow-none",
        secondary:
          "border-2 border-tech-2 bg-secondary text-secondary-foreground shadow-[3px_3px_0_0_var(--color-tech-2)] hover:bg-navy active:shadow-none",
        ghost: "hover:bg-accent hover:text-accent-foreground hover:underline hover:decoration-tech-3 hover:decoration-2 hover:underline-offset-4",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3 text-[11px]",
        lg: "h-12 rounded-md px-8 text-sm",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
