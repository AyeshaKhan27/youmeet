"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcwIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { ErrorState } from "@/components/error-state";

export default function CallError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex h-screen flex-col items-center justify-center gap-3 p-4">
      <ErrorState
        title="Call Error"
        description="Could not load the video call room."
      />
      <div className="flex items-center gap-2">
        <Button type="button" variant="outline" onClick={reset} className="gap-2">
          <RotateCcwIcon className="size-4" />
          Try again
        </Button>
        <Link href="/meetings" className={buttonVariants()}>
          Back to meetings
        </Link>
      </div>
    </div>
  );
}
