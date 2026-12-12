import * as React from "react";
import { cn } from "../../utils/index.js";
import { BrandLogo, type BrandLogoVariant } from "./brand-logo.js";
import { defaultRenderLink, type LinkRenderer, type NavLinkItem } from "./nav-types.js";
import { SocialLinks, type SocialLinksMap } from "./social-links.js";
import {
  resolveFontClass,
  resolveOverrideStyle,
  type LhFont,
  type SlotClasses,
} from "./style-props.js";

export type FooterVariant = "default" | "minimal" | "bordered";
export type FooterSize = "sm" | "default" | "lg";

export interface FooterProps {
  links?: NavLinkItem[];
  socials?: SocialLinksMap;
  logoVariant?: Extract<BrandLogoVariant, "horizontal" | "mark">;
  logoWordmark?: string;
  logoHoverAccent?: boolean;
  showMotto?: boolean;
  scrollToTopOnLogoClick?: boolean;
  renderLink?: LinkRenderer;
  copyrightName?: string;
  variant?: FooterVariant;
  size?: FooterSize;
  font?: LhFont;
  accentColor?: string;
  className?: string;
  style?: React.CSSProperties;
  classNames?: SlotClasses<
    "root" | "inner" | "brand" | "nav" | "link" | "socials" | "copyright"
  >;
}

const DEFAULT_FOOTER_LINKS: NavLinkItem[] = [
  { label: "Terms of Service", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
];

const VARIANT_CLASSES: Record<FooterVariant, string> = {
  default: "border-t border-white/[0.07] bg-surface-darker/90",
  minimal: "border-t border-white/[0.06] bg-transparent",
  bordered: "border-t border-white/[0.1] bg-surface",
};

const SIZE_CLASSES: Record<FooterSize, string> = {
  sm: "py-6 px-4 sm:px-6",
  default: "py-8 px-4 sm:px-6",
  lg: "py-10 px-4 sm:px-8",
};

export function Footer({
  links = DEFAULT_FOOTER_LINKS,
  socials,
  logoVariant = "horizontal",
  logoWordmark,
  logoHoverAccent = false,
  showMotto = true,
  scrollToTopOnLogoClick = false,
  renderLink = defaultRenderLink,
  copyrightName = "Limitless Hoops",
  variant = "default",
  size = "default",
  font,
  accentColor,
  className,
  style,
  classNames,
}: FooterProps) {
  const handleLogoClick = scrollToTopOnLogoClick
    ? () => window.scrollTo({ top: 0, behavior: "smooth" })
    : undefined;

  return (
    <footer
      style={resolveOverrideStyle({ accentColor, font, style })}
      className={cn(
        "w-full mt-auto",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        resolveFontClass(font),
        classNames?.root,
        className,
      )}
    >
      <div className={cn("mx-auto max-w-6xl flex flex-col gap-6", classNames?.inner)}>
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
          <div className={cn("flex flex-col items-center md:items-start gap-3", classNames?.brand)}>
            <BrandLogo
              variant={logoVariant}
              size="sm"
              wordmark={logoWordmark}
              hoverAccent={logoHoverAccent}
              onClick={handleLogoClick}
            />
            {showMotto && (
              <BrandLogo
                variant="slogan"
                size="sm"
                alt="Limitless Hoops Motto"
                imgClassName="opacity-50"
              />
            )}
          </div>

          {links.length > 0 && (
            <nav
              aria-label="Footer"
              className={cn(
                "flex flex-wrap items-center justify-center md:justify-end gap-x-5 gap-y-2 text-xs text-zinc-400",
                classNames?.nav,
              )}
            >
              {links.map((item) => {
                const linkClass = cn(
                  "font-medium text-zinc-400 hover:text-zinc-100 transition-colors",
                  classNames?.link,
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
                      {item.label}
                    </a>
                  );
                }
                return (
                  <React.Fragment key={item.href}>
                    {renderLink({
                      href: item.href,
                      className: linkClass,
                      children: item.label,
                    })}
                  </React.Fragment>
                );
              })}
            </nav>
          )}

          {socials && (
            <SocialLinks links={socials} size="sm" className={classNames?.socials} />
          )}
        </div>

        <div
          className={cn(
            "border-t border-white/[0.06] pt-4 text-center md:text-right text-[11px] text-zinc-500",
            classNames?.copyright,
          )}
        >
          <p>
            &copy; {new Date().getFullYear()} {copyrightName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
