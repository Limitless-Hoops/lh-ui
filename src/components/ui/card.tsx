import * as React from "react";
import { cn } from "../../utils/index.js";
import {
  resolveFontClass,
  resolveMotionClass,
  resolveOverrideStyle,
  resolveRadiusClass,
  type LhFont,
  type LhMotion,
  type LhRadius,
} from "./style-props.js";

export type CardVariant =
  | "default"
  | "elevated"
  | "glass"
  | "interactive"
  | "outline"
  | "highlight"
  | "danger"
  | "ghost";

export type CardPadding = "none" | "sm" | "default" | "lg";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  font?: LhFont;
  motion?: LhMotion;
  radius?: LhRadius;
  accentColor?: string;
}

const CARD_VARIANTS: Record<CardVariant, string> = {
  default:
    "rounded-xl border border-white/[0.08] bg-card text-card-foreground shadow-(--shadow-card)",
  elevated:
    "rounded-xl border border-white/[0.1] bg-surface-elevated text-card-foreground shadow-(--shadow-elevated)",
  glass:
    "rounded-xl border border-white/[0.08] bg-card/85 text-card-foreground backdrop-blur-xl shadow-(--shadow-card)",
  interactive:
    "rounded-xl border border-white/[0.08] bg-white/[0.02] text-card-foreground shadow-(--shadow-card) hover:-translate-y-0.5 hover:border-white/[0.18] hover:bg-white/[0.04]",
  outline:
    "rounded-xl border border-white/[0.14] bg-transparent text-card-foreground",
  highlight:
    "rounded-xl border border-(--lh-accent)/35 bg-linear-to-r from-(--lh-accent)/15 via-(--lh-accent)/5 to-transparent text-card-foreground shadow-(--shadow-card)",
  danger:
    "rounded-xl border border-red-500/25 bg-red-950/15 text-card-foreground backdrop-blur-xl shadow-(--shadow-card)",
  ghost:
    "rounded-xl border border-transparent bg-transparent text-card-foreground",
};

const CARD_PADDINGS: Record<CardPadding, string> = {
  none: "",
  sm: "p-3.5",
  default: "p-5",
  lg: "p-6 sm:p-8",
};

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className,
      variant = "default",
      padding = "none",
      font,
      motion = "snappy",
      radius,
      accentColor,
      style,
      ...props
    },
    ref,
  ) => (
    <div
      ref={ref}
      style={resolveOverrideStyle({ accentColor, font, style })}
      className={cn(
        CARD_VARIANTS[variant],
        variant === "interactive" && resolveMotionClass(motion),
        CARD_PADDINGS[padding],
        resolveFontClass(font),
        resolveRadiusClass(radius),
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = "Card";

export interface CardSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: CardPadding;
}

const CardHeader = React.forwardRef<HTMLDivElement, CardSectionProps>(
  ({ className, padding = "default", ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex flex-col space-y-1",
        padding === "sm" && "p-3.5 pb-2",
        padding === "default" && "p-5 pb-3",
        padding === "lg" && "p-6 pb-4",
        className,
      )}
      {...props}
    />
  ),
);
CardHeader.displayName = "CardHeader";

export interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  font?: LhFont;
}

const CardTitle = React.forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className, font, style, ...props }, ref) => (
    <h3
      ref={ref}
      style={resolveOverrideStyle({ font, style })}
      className={cn(
        "text-base font-semibold leading-snug tracking-tight text-zinc-50",
        resolveFontClass(font),
        className,
      )}
      {...props}
    />
  ),
);
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-xs sm:text-sm text-zinc-400", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<HTMLDivElement, CardSectionProps>(
  ({ className, padding = "default", ...props }, ref) => (
    <div
      ref={ref}
      className={cn(CARD_PADDINGS[padding], className)}
      {...props}
    />
  ),
);
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<HTMLDivElement, CardSectionProps>(
  ({ className, padding = "default", ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex items-center",
        padding === "sm" && "p-3.5 pt-0",
        padding === "default" && "p-5 pt-0",
        padding === "lg" && "p-6 pt-0",
        className,
      )}
      {...props}
    />
  ),
);
CardFooter.displayName = "CardFooter";

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent };
