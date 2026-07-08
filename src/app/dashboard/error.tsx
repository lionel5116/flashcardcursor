"use client";

import { Button } from "@/components/ui/button";

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-background px-4 text-center">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        Couldn&apos;t load your decks
      </h1>
      <p className="text-muted-foreground">
        The backend may be unreachable. Check that it's running and try
        again.
      </p>
      <Button onClick={reset}>Retry</Button>
    </div>
  );
}
