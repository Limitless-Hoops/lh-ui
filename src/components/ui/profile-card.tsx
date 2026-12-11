import { useState } from "react";
import { Avatar } from "./avatar.js";
import { Button } from "./button.js";
import { Card, CardContent } from "./card.js";

export interface ProfileCardProps {
  name: string;
  role: string;
  bio?: string;
  avatarSrc?: string | null;
  truncateAt?: number;
  className?: string;
}

export function ProfileCard({
  name,
  role,
  bio = "",
  avatarSrc,
  truncateAt = 100,
  className = "",
}: ProfileCardProps) {
  const [expanded, setExpanded] = useState(false);
  const shouldTruncate = bio.length > truncateAt;
  const displayBio =
    shouldTruncate && !expanded ? `${bio.substring(0, truncateAt)}...` : bio;

  return (
    <Card variant="interactive" className={`flex h-full flex-col ${className}`.trim()}>
      <CardContent className="flex flex-1 flex-col items-center justify-between p-6 sm:p-8 text-center">
        <div className="flex w-full flex-col items-center">
          <Avatar src={avatarSrc} alt={name} size="xl" bordered className="mb-5" />
          <h3 className="mb-1 text-xl font-bold text-white">{name}</h3>
          <p className="mb-4 text-xs font-extrabold uppercase tracking-wider text-primary">
            {role}
          </p>
          {displayBio && (
            <p className="text-sm leading-relaxed text-white/75">{displayBio}</p>
          )}
        </div>

        {shouldTruncate && (
          <Button
            type="button"
            variant="link"
            size="xs"
            onClick={() => setExpanded((prev) => !prev)}
            className="mt-4 text-white hover:text-primary uppercase tracking-wider font-extrabold no-underline hover:no-underline"
          >
            {expanded ? "Show Less" : "See More"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
