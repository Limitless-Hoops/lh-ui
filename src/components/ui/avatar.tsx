import * as React from "react";
import { useEffect, useRef, useState } from "react";
import FallbackMark from "../../../brand/limitless-hoops/limitless-hoops-mark-black.svg";
import { defaultRenderLink, type LinkRenderer } from "./nav-types.js";

export type AvatarSize = "sm" | "md" | "lg" | "xl";

export interface AvatarProps {
  src?: string | null;
  alt?: string;
  initials?: string;
  size?: AvatarSize;
  bordered?: boolean;
  className?: string;
}

const AVATAR_SIZES: Record<AvatarSize, string> = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-16 w-16 text-base",
  xl: "h-24 w-24 text-xl",
};

export function Avatar({
  src,
  alt = "Avatar",
  initials,
  size = "sm",
  bordered = false,
  className = "",
}: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const showImage = Boolean(src) && !imgFailed;
  const borderClass = bordered ? "border-2 border-primary" : "border border-white/20";

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/10 font-bold text-white ${AVATAR_SIZES[size]} ${borderClass} ${className}`.trim()}
    >
      {showImage ? (
        <img
          src={src!}
          alt={alt}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : initials ? (
        <span>{initials}</span>
      ) : (
        <img
          src={FallbackMark}
          alt={alt}
          className="h-3/5 w-3/5 object-contain brightness-0 invert opacity-80"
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

export interface AvatarMenuProps {
  initials?: string;
  src?: string | null;
  alt?: string;
  items: AvatarMenuItem[];
  renderLink?: LinkRenderer;
  className?: string;
}

export function AvatarMenu({
  initials,
  src,
  alt = "Account menu",
  items,
  renderLink = defaultRenderLink,
  className = "",
}: AvatarMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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

  return (
    <div
      ref={containerRef}
      className={`relative ${className}`.trim()}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={alt}
        onClick={() => setOpen((prev) => !prev)}
        onMouseEnter={() => setOpen(true)}
        className="rounded-full cursor-pointer transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Avatar src={src} initials={initials} alt={alt} size="sm" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-48 rounded-lg border border-white/10 bg-zinc-900/95 backdrop-blur-xl py-1 shadow-2xl z-50"
        >
          {items.map((item) => {
            const colorClass =
              item.variant === "danger"
                ? "text-red-400 hover:bg-white/10 hover:text-red-300"
                : "text-white/80 hover:bg-white/10 hover:text-white";
            const itemClass = `block w-full px-4 py-2 text-left text-sm transition-colors cursor-pointer ${colorClass}`;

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
      )}
    </div>
  );
}
