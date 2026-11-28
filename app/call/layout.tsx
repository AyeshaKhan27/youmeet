import type { ReactNode } from "react";

export default function CallLayout({ children }: { children: ReactNode }) {
  return <div className="h-screen bg-zinc-950">{children}</div>;
}
