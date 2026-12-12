import * as React from "react";
import { useState } from "react";
import { cn } from "../../utils/index.js";
import { Avatar, type AvatarSize } from "./avatar.js";
import { Button } from "./button.js";
import { Card, CardContent, type CardVariant } from "./card.js";
import {
  resolveFontClass,
  resolveOverrideStyle,
  type LhFont,
  type LhMotion,
  type LhRadius,
  type SlotClasses,
} from "./style-props.js";

export type ProfileCardVariant = "interactive" | "glass" | "minimal" | "bordered";
export type ProfileCardSize = "sm" | "default" | "lg";

export interface ProfileCardProps {
  name: string;
  role: string;
  bio?: string;
  avatarSrc?: string | null;
  truncateAt?: number;
  variant?: ProfileCardVariant;
  size?: ProfileCardSize;
  avatarSize?: AvatarSize;
  font?: LhFont;
  motion?: LhMotion;
  radius?: LhRadius;
  accentColor?: string;
  className?: string;
  style?: React.CSSProperties;
  classNames?: SlotClasses<
    "root" | "content" | "avatar" | "name" | "role" | "bio" | "toggleButton"
  >;
}

const CARD_VARIANT_MAP: Record<ProfileCardVariant, CardVariant> = {
  interactive: "interactive",
  glass: "glass",
  minimal: "ghost",
  bordered: "outline",
};

const SIZE_PADDING: Record<ProfileCardSize, string> = {
  sm: "p-4",
  default: "p-5",
  lg: "p-6",
};

const DEFAULT_AVATAR_SIZES: Record<ProfileCardSize, AvatarSize> = {
  sm: "md",
  default: "lg",
  lg: "xl",
};

export function ProfileCard({
  name,
  role,
  bio = "",
  avatarSrc,
  truncateAt = 110,
  variant = "interactive",
  size = "default",
  avatarSize,
  font,
  motion = "snappy",
  radius,
  accentColor,
  className,
  style,
  classNames,
}: ProfileCardProps) {
  const [expanded, setExpanded] = useState(false);
  const shouldTruncate = bio.length > truncateAt;
  const displayBio =
    shouldTruncate && !expanded ? `${bio.substring(0, truncateAt)}...` : bio;

  return (
    <Card
      variant={CARD_VARIANT_MAP[variant]}
      motion={motion}
      radius={radius}
      font={font}
      accentColor={accentColor}
      style={resolveOverrideStyle({ accentColor, font, style })}
      className={cn("flex h-full flex-col", classNames?.root, className)}
    >
      <CardContent
        padding="none"
        className={cn(
          "flex flex-1 flex-col items-center justify-between text-center",
          SIZE_PADDING[size],
          classNames?.content,
        )}
      >
        <div className="flex w-full flex-col items-center">
          <Avatar
            src={avatarSrc}
            alt={name}
            size={avatarSize ?? DEFAULT_AVATAR_SIZES[size]}
            bordered
            accentColor={accentColor}
            className={cn("mb-3.5", classNames?.avatar)}
          />
          <h3
            className={cn(
              "mb-1 text-base font-semibold text-zinc-50",
              resolveFontClass(font),
              classNames?.name,
            )}
          >
            {name}
          </h3>
          <p
            className={cn(
              "mb-3 text-xs font-medium tracking-wide text-(--lh-accent)",
              classNames?.role,
            )}
          >
            {role}
          </p>
          {displayBio && (
            <p className={cn("text-xs sm:text-sm leading-relaxed text-zinc-400", classNames?.bio)}>
              {displayBio}
            </p>
          )}
        </div>

        {shouldTruncate && (
          <Button
            type="button"
            variant="link"
            size="xs"
            accentColor={accentColor}
            onClick={() => setExpanded((prev) => !prev)}
            className={cn(
              "mt-3.5 text-zinc-300 hover:text-white no-underline hover:no-underline",
              classNames?.toggleButton,
            )}
          >
            {expanded ? "Show less" : "See more"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
