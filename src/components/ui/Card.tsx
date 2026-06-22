import { HTMLAttributes, forwardRef } from "react";

type CardVariant = "default" | "primary" | "elevated";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  as?: "div" | "a";
  href?: string;
}

const variantStyles: Record<CardVariant, string> = {
  default:
    "bg-surface-container-lowest border border-border-subtle hover:border-primary",
  primary:
    "bg-primary text-on-primary hover:bg-primary-fixed-variant",
  elevated:
    "bg-surface-container-lowest border border-border-subtle shadow-lg",
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ variant = "default", as: Tag = "div", className, children, href, ...props }, ref) => {
    const baseClasses =
      `rounded-xl p-6 transition-all duration-300 ${variantStyles[variant]} ${className ?? ""}`;

    if (Tag === "a") {
      return (
        <a ref={ref as any} href={href} className={`group block ${baseClasses}`} {...(props as any)}>
          {children}
        </a>
      );
    }

    return (
      <Tag ref={ref} className={baseClasses} {...props}>
        {children}
      </Tag>
    );
  },
);

Card.displayName = "Card";
