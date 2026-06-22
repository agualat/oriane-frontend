import { HTMLAttributes, forwardRef } from "react";

type BadgeVariant = "success" | "error" | "warning" | "info" | "neutral";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, string> = {
  success: "bg-success-green/10 text-success-green border-success-green/20",
  error: "bg-error-red/10 text-error-red border-error-red/20",
  warning: "bg-tertiary-fixed text-tertiary border-tertiary-fixed-dim",
  info: "bg-primary-fixed text-primary border-primary/20",
  neutral: "bg-surface-container-high text-on-surface-variant border-border-subtle",
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ variant = "neutral", className, children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-medium border ${variantStyles[variant]} ${className ?? ""}`}
        {...props}
      >
        {children}
      </span>
    );
  },
);

Badge.displayName = "Badge";
