import { auth } from "@clerk/nextjs/server";
import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Deck, Flashcard } from "@/lib/types";

import { AddCardDialog } from "./add-card-dialog";
import { DeleteCardDialog } from "./delete-card-dialog";
import { DeleteDeckDialog } from "./delete-deck-dialog";
import { EditCardDialog } from "./edit-card-dialog";
import { EditDeckDialog } from "./edit-deck-dialog";
import { StudySessionDialog } from "./study-session-dialog";

async function getDeck(deckId: string, userId: string): Promise<Deck | null> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/decks/${deckId}`,
    {
      headers: { "x-clerk-user-id": userId },
      cache: "no-store",
    }
  );

  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Failed to load deck (${res.status})`);

  return res.json();
}

async function getCards(
  deckId: string,
  userId: string
): Promise<Flashcard[]> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/decks/${deckId}/cards`,
    {
      headers: { "x-clerk-user-id": userId },
      cache: "no-store",
    }
  );

  if (!res.ok) throw new Error(`Failed to load cards (${res.status})`);

  return res.json();
}

export default async function DeckPage({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const { deckId } = await params;
  // proxy.ts already runs auth.protect() on this route, so userId is
  // guaranteed to be set here.
  const { userId } = await auth();

  const deck = await getDeck(deckId, userId as string);
  if (!deck) {
    notFound();
  }

  const cards = await getCards(deckId, userId as string);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 bg-background px-6 py-10 sm:px-10">
      <Button
        variant="ghost"
        size="sm"
        className="w-fit"
        nativeButton={false}
        render={<Link href="/dashboard" />}
      >
        <ArrowLeftIcon />
        Back to decks
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <CardTitle className="text-2xl font-semibold">
                {deck.title}
              </CardTitle>
              {deck.description && (
                <p className="text-muted-foreground">{deck.description}</p>
              )}
              <div className="flex gap-2 pt-1">
                <Badge variant="secondary">
                  {cards.length} card{cards.length === 1 ? "" : "s"}
                </Badge>
                <Badge variant="secondary">
                  Created {new Date(deck.created_at).toLocaleDateString()}
                </Badge>
              </div>
            </div>
            <div className="flex gap-2">
              <EditDeckDialog deck={deck} userId={userId as string} />
              <DeleteDeckDialog deck={deck} userId={userId as string} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 border-t border-border pt-(--card-spacing)">
          <div className="flex items-center justify-between text-sm">
            <span className="text-foreground">Study Progress</span>
            <span className="text-muted-foreground">0%</span>
          </div>
          <Progress value={0} />
          <div className="flex gap-2 pt-2">
            <StudySessionDialog cards={cards} />
            <AddCardDialog deckId={deckId} userId={userId as string} />
          </div>
        </CardContent>
      </Card>

      {cards.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border py-24 text-center">
          <p className="text-foreground">No cards yet</p>
          <p className="text-sm text-muted-foreground">
            This deck doesn&apos;t have any cards yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <Card key={card.id}>
              <CardHeader>
                <CardTitle className="text-xs font-normal text-muted-foreground">
                  Front
                </CardTitle>
                <p className="text-base text-foreground">{card.front}</p>
                <CardAction className="flex gap-1">
                  <EditCardDialog card={card} userId={userId as string} />
                  <DeleteCardDialog cardId={card.id} userId={userId as string} />
                </CardAction>
              </CardHeader>
              <CardContent className="border-t border-border pt-(--card-spacing)">
                <p className="mb-1 text-xs text-muted-foreground">Back</p>
                <p className="text-foreground">{card.back}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
