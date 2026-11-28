import { createAvatar } from "@dicebear/core";
import { botttsNeutral, initials } from "@dicebear/collection";

interface GenerateAvatarUriProps {
  seed: string;
  variant: "botttsNeutral" | "initials";
}

export function generateAvatarUri({ seed, variant }: GenerateAvatarUriProps) {
  const avatar =
    variant === "botttsNeutral"
      ? createAvatar(botttsNeutral, { seed })
      : createAvatar(initials, {
          seed,
          fontWeight: 500,
          fontSize: 42,
        });

  return avatar.toDataUri();
}
