import * as React from "react";
import { useEffect, useState } from "react";
import { cn } from "../../utils/index.js";
import { BrandLogo, type BrandLogoVariant } from "./brand-logo.js";
import { useAnimatedPresence } from "./motion-utils.js";
import { defaultRenderLink, type LinkRenderer, type NavLinkItem } from "./nav-types.js";
import {
  resolveFontClass,
  resolveOverrideStyle,
  type LhFont,
  type LhMotion,
  type SlotClasses,
} from "./style-props.js";

export type NavbarVariant = "glass" | "solid" | "transparent" | "floating";
export type NavbarSize = "sm" | "default" | "lg";

export interface NavbarProps {
  links?: NavLinkItem[];
  activePath?: string;
  actions?: React.ReactNode;
  mobileActions?: React.ReactNode;
  logoHref?: string;
  logoVariant?: Extract<BrandLogoVariant, "horizontal" | "mark">;
  logoWordmark?: string;
  logoHoverAccent?: boolean;
  position?: "sticky" | "fixed";
  variant?: NavbarVariant;
  size?: NavbarSize;
  motion?: LhMotion;
  font?: LhFont;
  accentColor?: string;
  renderLink?: LinkRenderer;
  className?: string;
  style?: React.CSSProperties;
  classNames?: SlotClasses<
    | "header"
    | "inner"
    | "brand"
    | "nav"
    | "link"
    | "activeLink"
    | "actions"
    | "menuButton"
    | "mobileDrawer"
    | "mobileNav"
    | "mobileLink"
  >;
}

const HEADER_VARIANTS: Record<NavbarVariant, string> = {
  glass: "border-b border-white/[0.07] bg-surface-darker/80 backdrop-blur-xl",
  solid: "border-b border-white/[0.08] bg-surface-darker",
  transparent: "border-b border-transparent bg-transparent",
  floating: "border-b border-transparent bg-transparent pt-2.5 px-3 sm:px-6",
};

const SIZE_CLASSES: Record<NavbarSize, string> = {
  sm: "h-12",
  default: "h-14",
  lg: "h-16",
};

export function Navbar({
  links = [],
  activePath,
  actions,
  mobileActions,
  logoHref = "/",
  logoVariant = "horizontal",
  logoWordmark,
  logoHoverAccent = false,
  position = "sticky",
  variant = "glass",
  size = "default",
  motion = "snappy",
  font,
  accentColor,
  renderLink = defaultRenderLink,
  className,
  style,
  classNames,
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { shouldRender, isVisible } = useAnimatedPresence(isOpen, 180);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const positionClass =
    position === "fixed" ? "fixed top-0 left-0 right-0" : "sticky top-0";
  const hasLinks = links.length > 0;
  const isFloating = variant === "floating";

  return (
    <>
      <header
        style={resolveOverrideStyle({ accentColor, font, style })}
        className={cn(
          positionClass,
          "z-50 w-full transition-all duration-200",
          !isFloating && SIZE_CLASSES[size],
          HEADER_VARIANTS[variant],
          scrolled &&
            variant === "transparent" &&
            "border-white/[0.07] bg-surface-darker/85 backdrop-blur-xl",
          scrolled && !isFloating && "shadow-[0_8px_30px_-12px_rgba(0,0,0,0.8)]",
          resolveFontClass(font),
          classNames?.header,
          className,
        )}
      >
        <div
          className={cn(
            "mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6",
            isFloating &&
              cn(
                SIZE_CLASSES[size],
                "rounded-xl border border-white/[0.09] bg-surface-darker/85 backdrop-blur-xl shadow-(--shadow-elevated)",
              ),
            classNames?.inner,
          )}
        >
          <div className={cn("shrink-0", classNames?.brand)}>
            {renderLink({
              href: logoHref,
              className: "inline-flex items-center hover:opacity-90 transition-opacity",
              children: (
                <BrandLogo
                  variant={logoVariant}
                  size={logoVariant === "mark" ? "md" : "md"}
                  wordmark={logoWordmark}
                  hoverAccent={logoHoverAccent}
                />
              ),
            })}
          </div>

          {hasLinks && (
            <nav
              aria-label="Primary"
              className={cn("hidden lg:flex items-center gap-1", classNames?.nav)}
            >
              {links.map((item) => {
                const isActive = activePath === item.href;
                const linkClass = cn(
                  "relative rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150",
                  isActive
                    ? cn("text-white bg-white/[0.06]", classNames?.activeLink)
                    : "text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]",
                  classNames?.link,
                );
                const content = (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-(--lh-accent)"
                      />
                    )}
                  </>
                );
                if (item.external) {
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClass}
                    >
                      {content}
                    </a>
                  );
                }
                return (
                  <React.Fragment key={item.href}>
                    {renderLink({
                      href: item.href,
                      className: linkClass,
                      "aria-current": isActive ? "page" : undefined,
                      children: content,
                    })}
                  </React.Fragment>
                );
              })}
            </nav>
          )}

          <div className="flex items-center gap-3">
            {actions && (
              <div
                className={cn(
                  hasLinks ? "hidden lg:flex items-center gap-2.5" : "flex items-center gap-2.5",
                  classNames?.actions,
                )}
              >
                {actions}
              </div>
            )}

            {hasLinks && (
              <button
                type="button"
                aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={isOpen}
                onClick={() => setIsOpen((prev) => !prev)}
                className={cn(
                  "group flex h-8 w-8 flex-col items-center justify-center gap-1 rounded-md border border-white/[0.08] bg-white/[0.02] lg:hidden cursor-pointer hover:border-white/[0.18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--lh-accent)/60",
                  classNames?.menuButton,
                )}
              >
                <span
                  className={cn(
                    "h-0.5 w-4 bg-zinc-200 transition-all duration-200",
                    isOpen && "translate-y-1.5 rotate-45",
                  )}
                />
                <span
                  className={cn(
                    "h-0.5 w-4 bg-zinc-200 transition-all duration-200",
                    isOpen && "opacity-0",
                  )}
                />
                <span
                  className={cn(
                    "h-0.5 w-4 bg-zinc-200 transition-all duration-200",
                    isOpen && "-translate-y-1.5 -rotate-45",
                  )}
                />
              </button>
            )}
          </div>
        </div>
      </header>

      {hasLinks && shouldRender && (
        <div
          className={cn(
            "fixed inset-0 z-40 flex flex-col justify-center bg-surface-darker/95 px-6 backdrop-blur-2xl lg:hidden",
            motion !== "none" && "transition-all duration-200 ease-(--ease-out-expo)",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 pointer-events-none",
            classNames?.mobileDrawer,
          )}
        >
          <nav
            aria-label="Mobile navigation"
            className={cn("mx-auto flex w-full max-w-xs flex-col gap-2 text-center", classNames?.mobileNav)}
          >
            {renderLink({
              href: logoHref,
              onClick: () => setIsOpen(false),
              className: cn(
                "rounded-lg px-4 py-2.5 text-lg font-display font-semibold transition-colors",
                activePath === logoHref
                  ? "bg-(--lh-accent)/15 text-white border border-(--lh-accent)/30"
                  : "text-zinc-300 hover:bg-white/[0.05] hover:text-white",
                classNames?.mobileLink,
              ),
              "aria-current": activePath === logoHref ? "page" : undefined,
              children: "Home",
            })}
            {links.map((item) => {
              const isActive = activePath === item.href;
              const linkClass = cn(
                "rounded-lg px-4 py-2.5 text-lg font-display font-semibold transition-colors",
                isActive
                  ? "bg-(--lh-accent)/15 text-white border border-(--lh-accent)/30"
                  : "text-zinc-300 hover:bg-white/[0.05] hover:text-white",
                classNames?.mobileLink,
              );
              return (
                <React.Fragment key={item.href}>
                  {renderLink({
                    href: item.href,
                    onClick: () => setIsOpen(false),
                    className: linkClass,
                    "aria-current": isActive ? "page" : undefined,
                    children: item.label,
                  })}
                </React.Fragment>
              );
            })}
            {mobileActions && (
              <div
                className="mt-4 flex items-center justify-center gap-3 border-t border-white/[0.08] pt-5"
                onClick={() => setIsOpen(false)}
              >
                {mobileActions}
              </div>
            )}
          </nav>
        </div>
      )}
    </>
  );
}
