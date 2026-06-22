import { InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ icon, className, ...props }, ref) => {
    return (
      <div className="relative w-full">
        {icon && (
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-headline-md">
            {icon}
          </span>
        )}
        <input
          ref={ref}
          className={`w-full bg-surface-gray border border-border-subtle rounded-lg text-body-md placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all ${icon ? "pl-10" : "pl-4"} pr-4 py-1.5 ${className ?? ""}`}
          {...props}
        />
      </div>
    );
  },
);

Input.displayName = "Input";
