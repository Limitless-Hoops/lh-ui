import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../utils/index.js";
import { prefersReducedMotion } from "./motion-utils.js";
import type { LhMotion } from "./style-props.js";

export type RevealVariant =
  | "fade-up"
  | "fade-down"
  | "fade-in"
  | "scale-in"
  | "slide-left"
  | "slide-right";

export interface RevealProps extends React.HTMLAttributes<HTMLElement> {
  variant?: RevealVariant;
  motion?: LhMotion;
  distance?: number;
  delay?: number;
  duration?: number;
  once?: boolean;
  threshold?: number;
  as?: "div" | "section" | "article" | "li" | "span";
}

function getHiddenTransform(variant: RevealVariant, distance: number): string {
  switch (variant) {
    case "fade-up":
      return `translate3d(0, ${distance}px, 0)`;
    case "fade-down":
      return `translate3d(0, -${distance}px, 0)`;
    case "slide-left":
      return `translate3d(${distance}px, 0, 0)`;
    case "slide-right":
      return `translate3d(-${distance}px, 0, 0)`;
    case "scale-in":
      return "scale(0.96)";
    case "fade-in":
    default:
      return "none";
  }
}

export function Reveal({
  variant = "fade-up",
  motion = "default",
  distance = 14,
  delay = 0,
  duration = 420,
  once = true,
  threshold = 0.08,
  as = "div",
  className,
  style,
  children,
  ...props
}: RevealProps) {
  const skipAnimation = motion === "none" || prefersReducedMotion();
  const [visible, setVisible] = useState(
    () => skipAnimation || typeof IntersectionObserver === "undefined",
  );
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (skipAnimation || typeof IntersectionObserver === "undefined") {
      return;
    }

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setVisible(false);
          }
        }
      },
      { threshold, rootMargin: "0px 0px -24px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [once, skipAnimation, threshold]);

  const Tag = as as React.ElementType;
  const easing =
    motion === "spring" ? "var(--ease-spring)" : "var(--ease-out-expo)";

  const computedStyle: React.CSSProperties | undefined = skipAnimation
    ? style
    : {
        opacity: visible ? 1 : 0,
        transform: visible ? "translate3d(0, 0, 0) scale(1)" : getHiddenTransform(variant, distance),
        transitionProperty: "opacity, transform",
        transitionDuration: `${duration}ms`,
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: easing,
        willChange: visible ? "auto" : "opacity, transform",
        ...style,
      };

  return (
    <Tag
      ref={ref}
      className={cn(className)}
      style={computedStyle}
      {...props}
    >
      {children}
    </Tag>
  );
}
