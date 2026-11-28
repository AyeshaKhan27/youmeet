"use client";

import Link from "next/link";
import { LogInIcon } from "lucide-react";
import {
  DefaultVideoPlaceholder,
  type StreamVideoParticipant,
  ToggleAudioPreviewButton,
  ToggleVideoPreviewButton,
  useCallStateHooks,
  VideoPreview,
} from "@stream-io/video-react-sdk";
import "@stream-io/video-react-sdk/dist/css/styles.css";
import { authClient } from "@/lib/auth-client";
import { generateAvatarUri } from "@/lib/avatar";
import { Button, buttonVariants } from "@/components/ui/button";

interface CallLobbyProps {
  onJoin: () => void;
}

function DisabledVideoPreview() {
  const { data } = authClient.useSession();

  return (
    <DefaultVideoPlaceholder
      participant={
        {
          name: data?.user.name ?? "",
          image:
            data?.user.image ??
            generateAvatarUri({
              seed: data?.user.name ?? "User",
              variant: "initials",
            }),
        } as StreamVideoParticipant
      }
    />
  );
}

function AllowBrowserPermissions() {
  return (
    <p className="text-sm text-muted-foreground">
      Please grant your browser permission to access your camera and microphone.
    </p>
  );
}

export function CallLobby({ onJoin }: CallLobbyProps) {
  const { useCameraState, useMicrophoneState } = useCallStateHooks();
  const { hasBrowserPermission: hasMicPermission } = useMicrophoneState();
  const { hasBrowserPermission: hasCameraPermission } = useCameraState();

  const hasBrowserMediaPermission = hasCameraPermission && hasMicPermission;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-stone-950 via-zinc-950 to-rose-950/40 p-4">
      <div className="flex w-full max-w-lg flex-col items-center justify-center gap-y-6 rounded-2xl border border-border/20 bg-card p-6 text-card-foreground shadow-xl sm:p-10">
        <div className="flex flex-col gap-y-1.5 text-center">
          <h6 className="text-xl font-semibold tracking-tight">
            Ready to join?
          </h6>
          <p className="text-sm text-muted-foreground">
            Set up your camera and microphone before joining.
          </p>
        </div>

        <div className="w-full overflow-hidden rounded-xl border border-border/60 bg-zinc-950">
          <VideoPreview
            DisabledVideoPreview={
              hasBrowserMediaPermission
                ? DisabledVideoPreview
                : AllowBrowserPermissions
            }
          />
        </div>

        <div className="flex gap-x-3">
          <ToggleAudioPreviewButton />
          <ToggleVideoPreviewButton />
        </div>

        <div className="flex w-full items-center justify-between gap-x-3">
          <Link
            href="/meetings"
            className={buttonVariants({ variant: "ghost" })}
          >
            Cancel
          </Link>
          <Button onClick={onJoin} className="gap-2 shadow-sm shadow-primary/25">
            <LogInIcon className="size-4" />
            Join Call
          </Button>
        </div>
      </div>
    </div>
  );
}
