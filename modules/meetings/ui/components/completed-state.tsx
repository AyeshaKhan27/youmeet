"use client";

import Link from "next/link";
import { format } from "date-fns";
import Markdown from "react-markdown";
import {
  BookOpenTextIcon,
  ClockFadingIcon,
  FileTextIcon,
  SparklesIcon,
  VideoIcon,
} from "lucide-react";
import type { MeetingGetOne } from "@/modules/meetings/types";
import { GeneratedAvatar } from "@/components/generated-avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Transcript } from "@/modules/meetings/ui/components/transcript";

interface CompletedStateProps {
  data: MeetingGetOne;
}

function formatDuration(seconds: number) {
  if (!seconds || seconds <= 0) return "No duration";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  if (mins === 0) return `${secs}s`;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}

export function CompletedState({ data }: CompletedStateProps) {
  return (
    <div className="flex flex-col gap-y-4">
      <Tabs defaultValue="summary">
        <div className="rounded-2xl border border-border/70 bg-card/95 px-3 py-1.5 shadow-sm">
          <ScrollArea>
            <TabsList className="h-10 bg-transparent p-0">
              <TabsTrigger value="summary" className="gap-1.5">
                <BookOpenTextIcon className="size-4" />
                Summary
              </TabsTrigger>
              <TabsTrigger value="transcript" className="gap-1.5">
                <FileTextIcon className="size-4" />
                Transcript
              </TabsTrigger>
              <TabsTrigger value="recording" className="gap-1.5">
                <VideoIcon className="size-4" />
                Recording
              </TabsTrigger>
              <TabsTrigger value="chat" className="gap-1.5">
                <SparklesIcon className="size-4" />
                Ask AI
              </TabsTrigger>
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>

        <TabsContent value="summary">
          <div className="rounded-2xl border border-border/70 bg-card/95 p-6 shadow-md shadow-rose-950/5 ring-1 ring-primary/10">
            <div className="flex flex-col gap-y-5">
              <h2 className="text-2xl font-semibold capitalize text-foreground">
                {data.name}
              </h2>

              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <Link
                  href={`/agents/${data.agent.id}`}
                  className="flex items-center gap-x-2 font-medium capitalize text-foreground underline-offset-4 hover:underline"
                >
                  <GeneratedAvatar
                    variant="botttsNeutral"
                    seed={data.agent.name}
                    className="size-6 border border-border/70"
                  />
                  {data.agent.name}
                </Link>
                {data.startedAt && (
                  <span>{format(new Date(data.startedAt), "PPP")}</span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className="gap-x-1.5 border-primary/20 bg-primary/5 text-primary"
                >
                  <SparklesIcon className="size-3.5" />
                  General summary
                </Badge>
                <Badge variant="outline" className="gap-x-1.5">
                  <ClockFadingIcon className="size-3.5 text-primary" />
                  {formatDuration(data.duration)}
                </Badge>
              </div>

              <div className="rounded-xl border border-border/60 bg-muted/25 p-5">
                <Markdown
                  components={{
                    h1: (props) => (
                      <h1
                        className="mb-4 text-2xl font-semibold text-foreground"
                        {...props}
                      />
                    ),
                    h2: (props) => (
                      <h2
                        className="mb-3 text-xl font-semibold text-foreground"
                        {...props}
                      />
                    ),
                    h3: (props) => (
                      <h3
                        className="mt-4 mb-2 text-lg font-semibold text-foreground first:mt-0"
                        {...props}
                      />
                    ),
                    h4: (props) => (
                      <h4
                        className="mt-3 mb-1.5 text-base font-medium text-foreground"
                        {...props}
                      />
                    ),
                    p: (props) => (
                      <p
                        className="mb-3 text-sm leading-relaxed text-muted-foreground last:mb-0"
                        {...props}
                      />
                    ),
                    ul: (props) => (
                      <ul
                        className="mb-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground"
                        {...props}
                      />
                    ),
                    ol: (props) => (
                      <ol
                        className="mb-3 list-decimal space-y-1.5 pl-5 text-sm text-muted-foreground"
                        {...props}
                      />
                    ),
                    strong: (props) => (
                      <strong
                        className="font-semibold text-foreground"
                        {...props}
                      />
                    ),
                  }}
                >
                  {data.summary ||
                    "No summary available yet for this meeting."}
                </Markdown>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="transcript">
          <Transcript meetingId={data.id} />
        </TabsContent>

        <TabsContent value="recording">
          <div className="rounded-2xl border border-border/70 bg-card/95 p-5 shadow-md shadow-rose-950/5 ring-1 ring-primary/10">
            {data.recordingUrl ? (
              <video
                src={data.recordingUrl}
                className="w-full rounded-xl"
                controls
              />
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No recording available yet for this meeting.
              </p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="chat">
          <div className="rounded-2xl border border-border/70 bg-card/95 p-6 text-sm text-muted-foreground shadow-sm">
            Ask AI about this meeting will be available here.
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
