"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Deck } from "@/lib/types";

const createDeckSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
});

type CreateDeckValues = z.infer<typeof createDeckSchema>;

export function DeckDashboard({
  initialDecks,
  userId,
}: {
  initialDecks: Deck[];
  userId: string;
}) {
  const [decks, setDecks] = useState(initialDecks);
  const [open, setOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateDeckValues>({
    resolver: zodResolver(createDeckSchema),
  });

  async function onSubmit(values: CreateDeckValues) {
    setFormError(null);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/decks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-clerk-user-id": userId,
      },
      body: JSON.stringify(values),
    });

    if (!res.ok) {
      setFormError("Something went wrong creating that deck. Try again.");
      return;
    }

    const deck: Deck = await res.json();
    setDecks((prev) => [{ ...deck, card_count: 0 }, ...prev]);
    reset();
    setOpen(false);
  }

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Your Decks
          </h1>
          <p className="text-sm text-muted-foreground">
            {decks.length === 0
              ? "You don't have any decks yet."
              : `${decks.length} deck${decks.length === 1 ? "" : "s"}`}
          </p>
        </div>

        <Dialog
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            if (!next) {
              reset();
              setFormError(null);
            }
          }}
        >
          <DialogTrigger render={<Button />}>
            <PlusIcon />
            New deck
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleSubmit(onSubmit)}>
              <DialogHeader>
                <DialogTitle>Create a new deck</DialogTitle>
                <DialogDescription>
                  Give your deck a title and an optional description.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    autoFocus
                    placeholder="e.g. Spanish from English"
                    {...register("title")}
                  />
                  {errors.title && (
                    <p className="text-sm text-destructive">
                      {errors.title.message}
                    </p>
                  )}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    placeholder="Optional"
                    {...register("description")}
                  />
                </div>
                {formError && (
                  <p className="text-sm text-destructive">{formError}</p>
                )}
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Creating..." : "Create deck"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {decks.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border py-24 text-center">
          <p className="text-foreground">No decks yet</p>
          <p className="text-sm text-muted-foreground">
            Create your first deck to start studying.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {decks.map((deck) => (
            <Link key={deck.id} href={`/decks/${deck.id}`} className="block">
              <Card className="transition-colors hover:bg-muted/50">
                <CardHeader>
                  <CardTitle>{deck.title}</CardTitle>
                  {deck.description && (
                    <CardDescription>{deck.description}</CardDescription>
                  )}
                </CardHeader>
                <CardFooter className="flex flex-col items-start gap-1">
                  <span className="text-xs text-muted-foreground">
                    {deck.card_count} card{deck.card_count === 1 ? "" : "s"}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {deck.updated_at
                      ? `Last edited: ${new Date(deck.updated_at).toLocaleDateString()}`
                      : deck.created_at
                      ? `Created: ${new Date(deck.created_at).toLocaleDateString()}`
                      : null}
                  </span>
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
