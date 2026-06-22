import { ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variantStyles: Record<Variant, string> = {
  primary:
    "bg-primary text-on-primary hover:bg-primary-fixed-variant border border-transparent",
  secondary:
    "bg-surface-container-high backdrop-blur-sm border border-deep-charcoal/20 text-deep-charcoal hover:bg-surface-container-highest",
  ghost:
    "bg-transparent text-on-surface-variant hover:bg-surface-container-high border border-transparent",
  danger:
    "bg-error-red text-on-primary hover:bg-error-red/90 border border-transparent",
};

const sizeStyles: Record<Size, string> = {
  sm: "py-1.5 px-3 text-label-sm",
  md: "py-2.5 px-4 text-label-caps",
  lg: "py-3 px-6 text-body-md",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", className, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={`inline-flex items-center justify-center uppercase transition-all rounded-lg ${variantStyles[variant]} ${sizeStyles[size]} ${className ?? ""}`}
        {...props}
      >
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
