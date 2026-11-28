import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { auth } from "@/lib/auth";
import { getQueryClient, trpc } from "@/trpc/server";
import { ClientErrorBoundary } from "@/components/error-boundary";
import { ErrorState } from "@/components/error-state";
import { LoadingState } from "@/components/loading-state";
import { CallView } from "@/modules/call/ui/views/call-view";

interface CallPageProps {
  params: Promise<{ meetingId: string }>;
}

async function CallPageContent({ params }: CallPageProps) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const { meetingId } = await params;
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(
    trpc.meetings.getOne.queryOptions({ id: meetingId }),
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ClientErrorBoundary
        fallback={
          <div className="flex h-screen items-center justify-center p-4">
            <ErrorState
              title="Unable to load call"
              description="Something went wrong while joining this meeting."
            />
          </div>
        }
      >
        <CallView meetingId={meetingId} />
      </ClientErrorBoundary>
    </HydrationBoundary>
  );
}

export default function CallPage({ params }: CallPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center">
          <LoadingState
            title="Preparing Call"
            description="Connecting to your meeting room..."
          />
        </div>
      }
    >
      <CallPageContent params={params} />
    </Suspense>
  );
}
