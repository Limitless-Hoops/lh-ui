import * as React from "react";
import { cn } from "../../utils/index.js";
import { BrandLogo, type BrandLogoVariant } from "./brand-logo.js";
import { BrandMotto } from "./brand-motto.js";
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
export type FooterCurrentMarkVariant = "pill" | "dot" | "text";

export interface FooterLinkItem extends NavLinkItem {
  id?: string;
  matchHosts?: string[];
  matchPorts?: string[];
  isCurrent?: boolean;
}

export interface FooterLinkGroup {
  title?: string;
  links: FooterLinkItem[];
}

export interface FooterProps {
  /** Flat master list of site/platform links (used when linkGroups is omitted). */
  links?: FooterLinkItem[];
  /** Optional grouped columns for larger multi-section link directories. */
  linkGroups?: FooterLinkGroup[];
  /** Legal links rendered alongside the copyright bar. */
  legalLinks?: FooterLinkItem[];
  /** Social links map; defaults to Limitless Hoops official channels. */
  socials?: SocialLinksMap;
  /** Optional explicit identifier/label/href override for which platform link is active. Auto-detected from window.location when omitted. */
  currentSite?: string;
  /** Show a "You're here" indicator next to the currently active platform link. */
  showCurrentMark?: boolean;
  /** Preset style for the current-site indicator mark. */
  currentMarkVariant?: FooterCurrentMarkVariant;
  /** Custom label or node rendered inside the current-site indicator (default "You're here"). */
  currentMarkLabel?: React.ReactNode;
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
    | "root"
    | "inner"
    | "brand"
    | "nav"
    | "group"
    | "link"
    | "activeLink"
    | "currentMark"
    | "socials"
    | "legal"
    | "copyright"
  >;
}

export const DEFAULT_FOOTER_MASTER_LINKS: FooterLinkItem[] = [
  {
    id: "landing",
    label: "Landing Page",
    href: "https://limitlesshoops.dev",
    external: true,
    matchHosts: [
      "limitlesshoops.dev",
      "www.limitlesshoops.dev",
      "limitlesshoops.com",
      "www.limitlesshoops.com",
    ],
    matchPorts: ["5174"],
  },
  {
    id: "app",
    label: "User Site",
    href: "https://app.limitlesshoops.dev",
    external: true,
    matchHosts: ["app.limitlesshoops.dev", "app.limitlesshoops.com"],
    matchPorts: ["5173"],
  },
];

const CURRENT_MARK_VARIANT_CLASSES: Record<FooterCurrentMarkVariant, string> = {
  pill: "inline-flex items-center gap-1.5 rounded-full border border-white/[0.14] bg-white/[0.06] px-2 py-0.5 text-[10px] font-medium tracking-normal text-zinc-200",
  dot: "inline-flex items-center gap-1 text-[10px] font-medium text-zinc-300",
  text: "inline-flex items-center gap-1 text-[10px] font-medium text-(--lh-accent)",
};

function isLocalHostname(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "0.0.0.0";
}

function isFooterLinkCurrent(item: FooterLinkItem, currentSite?: string): boolean {
  if (typeof item.isCurrent === "boolean") {
    return item.isCurrent;
  }
  const override = currentSite?.trim().toLowerCase();
  if (override) {
    return (
      item.id?.toLowerCase() === override ||
      item.label.toLowerCase() === override ||
      item.href.toLowerCase() === override
    );
  }
  if (typeof window === "undefined") {
    return false;
  }

  const curHost = window.location.hostname.toLowerCase();
  const curPort = window.location.port;

  if (!item.external && item.href.startsWith("/")) {
    return window.location.pathname === item.href;
  }

  if (isLocalHostname(curHost) && item.matchPorts?.includes(curPort)) {
    return true;
  }

  if (item.matchHosts?.some((h) => h.toLowerCase() === curHost)) {
    return true;
  }

  try {
    const parsed = new URL(item.href, window.location.origin);
    if (isLocalHostname(curHost)) {
      return Boolean(parsed.port && parsed.port === curPort);
    }
    return parsed.hostname.toLowerCase() === curHost;
  } catch {
    return false;
  }
}

export const DEFAULT_FOOTER_LEGAL_LINKS: NavLinkItem[] = [
  { label: "Terms of Service", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
];

export const DEFAULT_FOOTER_SOCIALS: SocialLinksMap = {
  youtube: "https://youtube.com/@limitlesshoops",
  facebook: "https://facebook.com/limitlesshoops",
  instagram: "https://instagram.com/limitlesshoops",
  twitter: "https://x.com/limitlesshoops",
  tiktok: "https://tiktok.com/@limitlesshoops",
};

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

function CurrentSiteBadge({
  label,
  variant,
  className,
}: {
  label: React.ReactNode;
  variant: FooterCurrentMarkVariant;
  className?: string;
}) {
  return (
    <span className={cn(CURRENT_MARK_VARIANT_CLASSES[variant], className)}>
      {variant !== "text" && (
        <span
          className="h-1.5 w-1.5 rounded-full bg-(--lh-accent) shadow-[0_0_6px_var(--lh-accent)]"
          aria-hidden="true"
        />
      )}
      <span>{label}</span>
    </span>
  );
}

function FooterLinkNode({
  item,
  linkClass,
  activeLinkClass,
  renderLink,
  isCurrent = false,
  showCurrentMark = true,
  currentMarkLabel = "You're here",
  currentMarkVariant = "pill",
  currentMarkClass,
}: {
  item: FooterLinkItem;
  linkClass: string;
  activeLinkClass?: string;
  renderLink: LinkRenderer;
  isCurrent?: boolean;
  showCurrentMark?: boolean;
  currentMarkLabel?: React.ReactNode;
  currentMarkVariant?: FooterCurrentMarkVariant;
  currentMarkClass?: string;
}) {
  const effectiveClass = isCurrent ? cn(linkClass, activeLinkClass) : linkClass;

  if (item.external) {
    return (
      <span className="inline-flex items-center gap-2">
        <a
          href={isCurrent ? "#" : item.href}
          target={isCurrent ? undefined : "_blank"}
          rel={isCurrent ? undefined : "noopener noreferrer"}
          aria-current={isCurrent ? "page" : undefined}
          onClick={
            isCurrent
              ? (e) => {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              : undefined
          }
          className={cn("group inline-flex items-center gap-1", effectiveClass)}
        >
          <span>{item.label}</span>
          {!isCurrent && (
            <svg
              className="h-3 w-3 opacity-40 transition-all duration-150 group-hover:opacity-90 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7 17L17 7" />
              <path d="M7 7h10v10" />
            </svg>
          )}
        </a>
        {isCurrent && showCurrentMark && (
          <CurrentSiteBadge
            label={currentMarkLabel}
            variant={currentMarkVariant}
            className={currentMarkClass}
          />
        )}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-2">
      {renderLink({
        href: item.href,
        className: effectiveClass,
        "aria-current": isCurrent ? "page" : undefined,
        children: item.label,
      })}
      {isCurrent && showCurrentMark && (
        <CurrentSiteBadge
          label={currentMarkLabel}
          variant={currentMarkVariant}
          className={currentMarkClass}
        />
      )}
    </span>
  );
}

export function Footer({
  links = DEFAULT_FOOTER_MASTER_LINKS,
  linkGroups,
  legalLinks = DEFAULT_FOOTER_LEGAL_LINKS,
  socials = DEFAULT_FOOTER_SOCIALS,
  currentSite,
  showCurrentMark = true,
  currentMarkVariant = "pill",
  currentMarkLabel = "You're here",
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

  const groups: FooterLinkGroup[] =
    linkGroups && linkGroups.length > 0
      ? linkGroups
      : links.length > 0
      ? [{ title: "Platform", links }]
      : [];

  const linkClass = cn(
    "text-[13px] font-medium text-zinc-400 hover:text-white transition-colors",
    classNames?.link,
  );
  const activeLinkClass = cn("text-white font-semibold", classNames?.activeLink);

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
      <div className={cn("mx-auto max-w-6xl flex flex-col gap-10", classNames?.inner)}>
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-10">
          {/* Left: Brand Logo + Motto + Socials */}
          <div className={cn("flex flex-col items-center md:items-start gap-3", classNames?.brand)}>
            <BrandLogo
              variant={logoVariant}
              size="lg"
              wordmark={logoWordmark}
              hoverAccent={logoHoverAccent}
              onClick={handleLogoClick}
            />
            {showMotto && (
              <BrandMotto variant="default" size="sm" font="sans" />
            )}
            {socials && (
              <SocialLinks
                links={socials}
                size="md"
                className={cn("pt-2", classNames?.socials)}
              />
            )}
          </div>

          {/* Right: Vertically Stacked Category Columns */}
          {groups.length > 0 && (
            <nav
              aria-label="Footer"
              className={cn(
                "flex flex-wrap justify-center md:justify-end gap-12",
                classNames?.nav,
              )}
            >
              {groups.map((group, idx) => (
                <div
                  key={group.title ?? `group-${idx}`}
                  className={cn(
                    "flex flex-col items-center md:items-start space-y-2.5",
                    classNames?.group,
                  )}
                >
                  {group.title && (
                    <span className="text-xs font-semibold text-zinc-200 tracking-wide pb-0.5">
                      {group.title}
                    </span>
                  )}
                  {group.links.map((item) => (
                    <FooterLinkNode
                      key={`${item.label}-${item.href}`}
                      item={item}
                      linkClass={linkClass}
                      activeLinkClass={activeLinkClass}
                      renderLink={renderLink}
                      isCurrent={isFooterLinkCurrent(item, currentSite)}
                      showCurrentMark={showCurrentMark}
                      currentMarkLabel={currentMarkLabel}
                      currentMarkVariant={currentMarkVariant}
                      currentMarkClass={classNames?.currentMark}
                    />
                  ))}
                </div>
              ))}
            </nav>
          )}
        </div>

        {/* Bottom Bar: ToS / Privacy + Copyright */}
        <div
          className={cn(
            "border-t border-white/[0.06] pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-zinc-500",
            classNames?.copyright,
          )}
        >
          {legalLinks.length > 0 ? (
            <div className={cn("flex items-center gap-4", classNames?.legal)}>
              {legalLinks.map((item) => (
                <FooterLinkNode
                  key={`${item.label}-${item.href}`}
                  item={item}
                  linkClass={cn(
                    "text-[11px] font-medium text-zinc-500 hover:text-zinc-200 transition-colors",
                    classNames?.link,
                  )}
                  renderLink={renderLink}
                />
              ))}
            </div>
          ) : (
            <span />
          )}

          <p>
            &copy; {new Date().getFullYear()} {copyrightName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
