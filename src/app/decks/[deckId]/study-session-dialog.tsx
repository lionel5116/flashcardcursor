"use client";

import { PlayIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Flashcard } from "@/lib/types";

export function StudySessionDialog({ cards }: { cards: Flashcard[] }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [showBack, setShowBack] = useState(false);

  const isFirst = index === 0;
  const isLast = index === cards.length - 1;
  const card = cards[index];

  function reset() {
    setIndex(0);
    setShowBack(false);
  }

  function goNext() {
    setShowBack(false);
    setIndex((i) => Math.min(i + 1, cards.length - 1));
  }

  function goPrev() {
    setShowBack(false);
    setIndex((i) => Math.max(i - 1, 0));
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger
        render={<Button className="flex-1" disabled={cards.length === 0} />}
      >
        <PlayIcon />
        Start Study Session
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Studying</DialogTitle>
        </DialogHeader>

        {card && (
          <div className="flex flex-col gap-4">
            <p className="text-center text-sm text-muted-foreground">
              Card {index + 1} of {cards.length}
            </p>

            <button
              type="button"
              onClick={() => setShowBack((s) => !s)}
              className="flex min-h-48 flex-col items-center justify-center gap-2 rounded-xl border border-border bg-muted/30 p-6 text-center transition-colors hover:bg-muted/50"
            >
              <span className="text-xs text-muted-foreground">
                {showBack ? "Back" : "Front"}
              </span>
              <span className="text-lg text-foreground">
                {showBack ? card.back : card.front}
              </span>
              {!showBack && (
                <span className="mt-2 text-xs text-muted-foreground">
                  Click to reveal answer
                </span>
              )}
            </button>

            <div className="flex items-center justify-between gap-2">
              <Button variant="outline" onClick={goPrev} disabled={isFirst}>
                Previous
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowBack((s) => !s)}
              >
                {showBack ? "Show Front" : "Show Answer"}
              </Button>
              <Button variant="outline" onClick={goNext} disabled={isLast}>
                Next
              </Button>
            </div>

            <DialogClose render={<Button variant="ghost" />}>
              End session
            </DialogClose>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
