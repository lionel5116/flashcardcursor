import { SignOutButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";

import { Button } from "@/components/ui/button";
import type { Deck } from "@/lib/types";

import { DeckDashboard } from "./deck-dashboard";

async function getDecks(userId: string): Promise<Deck[]> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/decks`, {
    headers: { "x-clerk-user-id": userId },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to load decks (${res.status})`);
  }

  return res.json();
}

export default async function DashboardPage() {
  // proxy.ts already runs auth.protect() on this route, so userId is
  // guaranteed to be set here.
  const { userId } = await auth();
  const decks = await getDecks(userId as string);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 bg-background px-6 py-10 sm:px-10">
      <div className="flex justify-end">
        <SignOutButton redirectUrl="/sign-in">
          <Button variant="outline" size="sm">
            Log out
          </Button>
        </SignOutButton>
      </div>
      <DeckDashboard initialDecks={decks} userId={userId as string} />
    </div>
  );
}
