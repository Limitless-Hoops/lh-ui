import * as React from "react";

export interface NavLinkItem {
  label: string;
  href: string;
  external?: boolean;
}

export interface LinkRendererProps {
  href: string;
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
  "aria-current"?: "page" | undefined;
}

export type LinkRenderer = (props: LinkRendererProps) => React.ReactNode;

/**
 * Default link renderer that produces a standard anchor element when no
 * router-specific Link wrapper is provided.
 */
export const defaultRenderLink: LinkRenderer = ({
  href,
  className,
  children,
  onClick,
  ...rest
}) => (
  <a href={href} className={className} onClick={onClick} {...rest}>
    {children}
  </a>
);
