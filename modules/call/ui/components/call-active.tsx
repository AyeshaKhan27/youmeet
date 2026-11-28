"use client";

import Image from "next/image";
import Link from "next/link";
import { CallControls, SpeakerLayout } from "@stream-io/video-react-sdk";

interface CallActiveProps {
  onLeave: () => void;
  meetingName: string;
}

export function CallActive({ onLeave, meetingName }: CallActiveProps) {
  return (
    <div className="flex h-screen flex-col justify-between bg-zinc-950 p-4 text-white">
      <div className="flex items-center gap-3 rounded-full border border-white/10 bg-zinc-900/90 px-4 py-2.5">
        <Link
          href="/meetings"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white p-1"
        >
          <Image src="/logo.svg" width={20} height={20} alt="YouMeet logo" />
        </Link>
        <h4 className="truncate text-sm font-medium sm:text-base">
          {meetingName}
        </h4>
      </div>

      <div className="min-h-0 flex-1 py-4">
        <SpeakerLayout />
      </div>

      <div className="mx-auto w-fit rounded-full border border-white/10 bg-zinc-900/90 px-4 py-1.5">
        <CallControls onLeave={onLeave} />
      </div>
    </div>
  );
}
