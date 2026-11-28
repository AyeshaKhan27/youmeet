"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { SearchIcon } from "lucide-react";
import { useTRPC } from "@/trpc/client";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

interface TranscriptProps {
  meetingId: string;
}

export function Transcript({ meetingId }: TranscriptProps) {
  const trpc = useTRPC();
  const { data } = useQuery(
    trpc.meetings.getTranscript.queryOptions({ id: meetingId }),
  );
  const [searchQuery, setSearchQuery] = useState("");

  const filteredData = (data ?? []).filter((item) =>
    item.text.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="flex w-full flex-col gap-y-4 rounded-2xl border border-border/70 bg-card/95 p-5 shadow-md shadow-rose-950/5 ring-1 ring-primary/10">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-medium text-foreground">Transcript</p>
        <div className="relative w-full sm:w-64">
          <Input
            placeholder="Search transcript..."
            className="h-9 bg-background pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>

      <ScrollArea className="max-h-[420px]">
        <div className="flex flex-col gap-y-3 pr-2">
          {filteredData.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No transcript entries found.
            </p>
          ) : (
            filteredData.map((item, idx) => (
              <div
                key={`${item.speaker_id}-${item.start_ts}-${idx}`}
                className="flex flex-col gap-y-1.5 rounded-xl border border-border/60 bg-muted/25 p-3.5 transition-colors hover:bg-accent/40"
              >
                <div className="flex items-center gap-x-2">
                  <Avatar className="size-6 border border-border/70">
                    <AvatarImage src={item.user.image} alt={item.user.name} />
                  </Avatar>
                  <p className="text-sm font-medium text-foreground">
                    {item.user.name}
                  </p>
                  <p className="text-xs font-medium text-primary">
                    {format(new Date(0, 0, 0, 0, 0, 0, item.start_ts), "mm:ss")}
                  </p>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.text}
                </p>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
