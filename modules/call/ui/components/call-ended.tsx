import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export function CallEnded() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-stone-950 via-zinc-950 to-rose-950/40 p-4">
      <div className="flex w-full max-w-md flex-col items-center justify-center gap-y-6 rounded-2xl border border-border/20 bg-card p-8 text-center text-card-foreground shadow-xl">
        <div className="flex flex-col gap-y-1.5">
          <h6 className="text-xl font-semibold tracking-tight">
            You have ended the call
          </h6>
          <p className="text-sm text-muted-foreground">
            Your meeting summary will appear in a few minutes.
          </p>
        </div>

        <Link
          href="/meetings"
          className={buttonVariants({ className: "shadow-sm shadow-primary/25" })}
        >
          Back to meetings
        </Link>
      </div>
    </div>
  );
}
