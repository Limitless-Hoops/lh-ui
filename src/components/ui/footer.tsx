import * as React from "react";
import { BrandLogo, type BrandLogoVariant } from "./brand-logo.js";
import { SocialLinks, type SocialLinksMap } from "./social-links.js";
import { defaultRenderLink, type LinkRenderer, type NavLinkItem } from "./nav-types.js";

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
  className?: string;
}

const DEFAULT_FOOTER_LINKS: NavLinkItem[] = [
  { label: "Terms of Service", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
];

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
  className = "",
}: FooterProps) {
  const handleLogoClick = scrollToTopOnLogoClick
    ? () => window.scrollTo({ top: 0, behavior: "smooth" })
    : undefined;

  return (
    <footer
      className={`w-full border-t border-white/10 bg-surface-darker/90 py-10 px-4 sm:px-8 mt-auto ${className}`.trim()}
    >
      <div className="mx-auto max-w-7xl flex flex-col gap-8">
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-8">
          {/* Brand Logo & Optional Motto */}
          <div className="flex flex-col items-center md:items-start gap-4">
            <BrandLogo
              variant={logoVariant}
              size={logoVariant === "mark" ? "md" : "md"}
              wordmark={logoWordmark}
              hoverAccent={logoHoverAccent}
              onClick={handleLogoClick}
            />
            {showMotto && (
              <BrandLogo
                variant="slogan"
                size="md"
                alt="Limitless Hoops Motto"
                imgClassName="opacity-60"
              />
            )}
          </div>

          {/* Navigation Links */}
          {links.length > 0 && (
            <nav
              aria-label="Footer"
              className="flex flex-wrap items-center justify-center md:justify-end gap-x-6 gap-y-2 text-sm text-white/60"
            >
              {links.map((item) => {
                const linkClass =
                  "font-semibold uppercase tracking-wider text-white/70 hover:text-primary transition-colors";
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

          {/* Optional Social Links */}
          {socials && <SocialLinks links={socials} size="md" />}
        </div>

        <div className="border-t border-white/10 pt-6 text-center md:text-right text-xs text-white/40">
          <p>&copy; {new Date().getFullYear()} {copyrightName}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
