import type {
  InputHTMLAttributes,
  LabelHTMLAttributes,
  ReactNode,
  Ref,
} from "react";

interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  children: ReactNode;
}

export function Label({ className = "", children, ...props }: LabelProps) {
  return (
    <label
      className={`mb-1.5 block text-sm font-medium text-foreground ${className}`.trim()}
      {...props}
    >
      {children}
    </label>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
  ref?: Ref<HTMLInputElement>;
}

export function Input({
  hasError = false,
  className = "",
  ref,
  ...props
}: InputProps) {
  return (
    <input
      ref={ref}
      aria-invalid={hasError || undefined}
      className={`w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:ring-2 ${
        hasError
          ? "border-red-400 focus:border-red-600 focus:ring-red-200"
          : "border-border focus:border-primary focus:ring-primary/15"
      } ${className}`.trim()}
      {...props}
    />
  );
}

interface FieldErrorProps {
  id?: string;
  children?: ReactNode;
}

export function FieldError({ id, children }: FieldErrorProps) {
  if (!children) return null;

  return (
    <p id={id} role="alert" className="mt-1.5 text-xs font-medium text-red-700">
      {children}
    </p>
  );
}
