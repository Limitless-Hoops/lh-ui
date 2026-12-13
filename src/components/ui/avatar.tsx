import * as React from "react";
import { useEffect, useRef, useState } from "react";
import FallbackMark from "../../../brand/limitless-hoops/limitless-hoops-mark-black.svg";
import { cn } from "../../utils/index.js";
import { useAnimatedPresence } from "./motion-utils.js";
import { defaultRenderLink, type LinkRenderer } from "./nav-types.js";
import {
  resolveFontClass,
  resolveMotionClass,
  resolveOverrideStyle,
  type LhFont,
  type LhMotion,
  type SlotClasses,
} from "./style-props.js";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type AvatarVariant = "circle" | "rounded" | "square";

export interface AvatarProps {
  src?: string | null;
  alt?: string;
  initials?: string;
  size?: AvatarSize;
  variant?: AvatarVariant;
  bordered?: boolean;
  accentColor?: string;
  className?: string;
  style?: React.CSSProperties;
  classNames?: SlotClasses<"root" | "image" | "initials" | "fallback">;
}

const AVATAR_SIZES: Record<AvatarSize, string> = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-7 w-7 text-[11px]",
  md: "h-9 w-9 text-xs",
  lg: "h-14 w-14 text-sm",
  xl: "h-20 w-20 text-base",
};

const AVATAR_SHAPES: Record<AvatarVariant, string> = {
  circle: "rounded-full",
  rounded: "rounded-xl",
  square: "rounded-md",
};

export function Avatar({
  src,
  alt = "Avatar",
  initials,
  size = "sm",
  variant = "circle",
  bordered = false,
  accentColor,
  className,
  style,
  classNames,
}: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const showImage = Boolean(src) && !imgFailed;
  const borderClass = bordered
    ? "border-2 border-(--lh-accent)"
    : "border border-white/15";

  return (
    <span
      style={resolveOverrideStyle({ accentColor, style })}
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden bg-white/[0.08] font-semibold text-zinc-100",
        AVATAR_SIZES[size],
        AVATAR_SHAPES[variant],
        borderClass,
        classNames?.root,
        className,
      )}
    >
      {showImage ? (
        <img
          src={src!}
          alt={alt}
          onError={() => setImgFailed(true)}
          className={cn("h-full w-full object-cover", classNames?.image)}
        />
      ) : initials ? (
        <span className={classNames?.initials}>{initials}</span>
      ) : (
        <img
          src={FallbackMark}
          alt={alt}
          className={cn(
            "h-3/5 w-3/5 object-contain brightness-0 invert opacity-75",
            classNames?.fallback,
          )}
        />
      )}
    </span>
  );
}

export interface AvatarMenuItem {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: "default" | "danger";
}

export type AvatarMenuVariant = "glass" | "solid";

export interface AvatarMenuProps {
  initials?: string;
  src?: string | null;
  alt?: string;
  items: AvatarMenuItem[];
  size?: AvatarSize;
  variant?: AvatarMenuVariant;
  triggerMode?: "click" | "hover";
  align?: "left" | "right";
  motion?: LhMotion;
  font?: LhFont;
  accentColor?: string;
  renderLink?: LinkRenderer;
  className?: string;
  style?: React.CSSProperties;
  classNames?: SlotClasses<"root" | "trigger" | "menu" | "item" | "dangerItem">;
}

export function AvatarMenu({
  initials,
  src,
  alt = "Account menu",
  items,
  size = "sm",
  variant = "glass",
  triggerMode = "click",
  align = "right",
  motion = "snappy",
  font,
  accentColor,
  renderLink = defaultRenderLink,
  className,
  style,
  classNames,
}: AvatarMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { shouldRender, isVisible } = useAnimatedPresence(open, 150);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const isHover = triggerMode === "hover";

  return (
    <div
      ref={containerRef}
      style={resolveOverrideStyle({ accentColor, font, style })}
      className={cn("relative", resolveFontClass(font), classNames?.root, className)}
      onMouseLeave={isHover ? () => setOpen(false) : undefined}
    >
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={alt}
        onClick={() => setOpen((prev) => !prev)}
        onMouseEnter={isHover ? () => setOpen(true) : undefined}
        className={cn(
          "inline-flex items-center rounded-full cursor-pointer transition-all hover:opacity-90",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--lh-accent)/60",
          classNames?.trigger,
        )}
      >
        <Avatar src={src} initials={initials} alt={alt} size={size} accentColor={accentColor} />
      </button>

      {shouldRender && (
        <div
          className={cn(
            "absolute top-full z-50 pt-1.5",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          <div
            role="menu"
            className={cn(
              "w-44 rounded-xl border border-white/[0.1] p-1 shadow-(--shadow-elevated)",
              align === "right" ? "origin-top-right" : "origin-top-left",
              variant === "glass" ? "bg-[#141418]/95 backdrop-blur-xl" : "bg-surface",
              resolveMotionClass(motion),
              isVisible
                ? "opacity-100 scale-100 translate-y-0"
                : "opacity-0 scale-95 -translate-y-1 pointer-events-none",
              classNames?.menu,
            )}
          >
            {items.map((item) => {
              const isDanger = item.variant === "danger";
              const itemClass = cn(
                "block w-full rounded-lg px-3 py-1.5 text-left text-xs sm:text-sm font-medium transition-colors cursor-pointer",
                isDanger
                  ? cn("text-red-400 hover:bg-red-500/10 hover:text-red-300", classNames?.dangerItem)
                  : cn("text-zinc-300 hover:bg-white/[0.07] hover:text-white", classNames?.item),
              );

              if (item.href) {
                return (
                  <React.Fragment key={item.label}>
                    {renderLink({
                      href: item.href,
                      className: itemClass,
                      onClick: () => setOpen(false),
                      children: item.label,
                    })}
                  </React.Fragment>
                );
              }

              return (
                <button
                  key={item.label}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    item.onClick?.();
                  }}
                  className={itemClass}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
