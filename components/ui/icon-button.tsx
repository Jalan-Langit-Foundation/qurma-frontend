import * as React from "react";
import {
  iconButtonClassName,
  type IconButtonSize,
  type IconButtonVariant,
} from "./button-styles";

export interface IconButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "aria-label" | "children"
> {
  label: string;
  icon: React.ReactElement<{ "aria-hidden"?: boolean | "true" | "false" }>;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  children?: React.ReactNode;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      label,
      icon,
      variant,
      size,
      className,
      type = "button",
      children,
      ...props
    },
    ref,
  ) => (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      className={iconButtonClassName({ variant, size, className })}
      {...props}
    >
      {React.cloneElement(icon, { "aria-hidden": "true" })}
      {children}
    </button>
  ),
);

IconButton.displayName = "IconButton";
