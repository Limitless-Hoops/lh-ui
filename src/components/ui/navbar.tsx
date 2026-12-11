import * as React from "react";
import { useEffect, useState } from "react";
import { BrandLogo, type BrandLogoVariant } from "./brand-logo.js";
import { defaultRenderLink, type LinkRenderer, type NavLinkItem } from "./nav-types.js";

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
  renderLink?: LinkRenderer;
  className?: string;
}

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
  renderLink = defaultRenderLink,
  className = "",
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const positionClass = position === "fixed" ? "fixed top-0 left-0 right-0" : "sticky top-0";
  const hasLinks = links.length > 0;

  return (
    <>
      <header
        className={`${positionClass} z-50 h-20 w-full border-b border-white/10 bg-surface-darker/85 backdrop-blur-xl ${className}`.trim()}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-8">
          <div className="shrink-0">
            {renderLink({
              href: logoHref,
              className: "inline-flex items-center hover:opacity-90 transition-opacity",
              children: (
                <BrandLogo
                  variant={logoVariant}
                  size={logoVariant === "mark" ? "lg" : "md"}
                  wordmark={logoWordmark}
                  hoverAccent={logoHoverAccent}
                />
              ),
            })}
          </div>

          {hasLinks && (
            <nav aria-label="Primary" className="hidden lg:flex items-center gap-6">
              {links.map((item) => {
                const isActive = activePath === item.href;
                const linkClass = `text-sm font-semibold uppercase tracking-wider transition-colors ${
                  isActive ? "text-primary" : "text-white hover:text-primary"
                }`;
                if (item.external) {
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClass}
                    >
                      {item.label}
                    </a>
                  );
                }
                return (
                  <React.Fragment key={item.href}>
                    {renderLink({
                      href: item.href,
                      className: linkClass,
                      "aria-current": isActive ? "page" : undefined,
                      children: item.label,
                    })}
                  </React.Fragment>
                );
              })}
            </nav>
          )}

          <div className="flex items-center gap-4">
            {actions && (
              <div className={hasLinks ? "hidden lg:flex items-center gap-3" : "flex items-center gap-3"}>
                {actions}
              </div>
            )}

            {hasLinks && (
              <button
                type="button"
                aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={isOpen}
                onClick={() => setIsOpen((prev) => !prev)}
                className="group flex flex-col justify-center gap-1.5 p-2 lg:hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
              >
                <span
                  className={`h-0.5 w-6 bg-white transition-all duration-300 group-hover:bg-primary ${
                    isOpen ? "translate-y-2 rotate-45" : ""
                  }`}
                />
                <span
                  className={`h-0.5 w-6 bg-white transition-all duration-300 group-hover:bg-primary ${
                    isOpen ? "opacity-0" : ""
                  }`}
                />
                <span
                  className={`h-0.5 w-6 bg-white transition-all duration-300 group-hover:bg-primary ${
                    isOpen ? "-translate-y-2 -rotate-45" : ""
                  }`}
                />
              </button>
            )}
          </div>
        </div>
      </header>

      {hasLinks && isOpen && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-surface-darker/95 backdrop-blur-xl lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col items-center gap-7 text-center">
            {renderLink({
              href: logoHref,
              onClick: () => setIsOpen(false),
              className: `text-2xl font-extrabold uppercase tracking-wider transition-colors ${
                activePath === logoHref ? "text-primary" : "text-white hover:text-primary"
              }`,
              "aria-current": activePath === logoHref ? "page" : undefined,
              children: "Home",
            })}
            {links.map((item) => {
              const isActive = activePath === item.href;
              const linkClass = `text-2xl font-extrabold uppercase tracking-wider transition-colors ${
                isActive ? "text-primary" : "text-white hover:text-primary"
              }`;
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
                className="mt-4 flex items-center justify-center gap-3"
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
