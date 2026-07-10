"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PencilIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Flashcard } from "@/lib/types";

const editCardSchema = z.object({
  front: z.string().min(1, "Front is required"),
  back: z.string().min(1, "Back is required"),
});

type EditCardValues = z.infer<typeof editCardSchema>;

export function EditCardDialog({
  card,
  userId,
}: {
  card: Flashcard;
  userId: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditCardValues>({
    resolver: zodResolver(editCardSchema),
    values: { front: card.front, back: card.back },
  });

  async function onSubmit(values: EditCardValues) {
    setFormError(null);

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/cards/${card.id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-clerk-user-id": userId,
        },
        body: JSON.stringify(values),
      }
    );

    if (!res.ok) {
      setFormError("Something went wrong saving that card. Try again.");
      return;
    }

    setOpen(false);
    router.refresh();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          reset({ front: card.front, back: card.back });
          setFormError(null);
        }
      }}
    >
      <DialogTrigger render={<Button variant="ghost" size="icon-sm" />}>
        <PencilIcon />
        <span className="sr-only">Edit card</span>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Edit Card</DialogTitle>
            <DialogDescription>
              Update the front and back of this card.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor={`front-${card.id}`}>Front</Label>
              <Textarea
                id={`front-${card.id}`}
                autoFocus
                placeholder="Enter the question or prompt..."
                {...register("front")}
              />
              {errors.front && (
                <p className="text-sm text-destructive">
                  {errors.front.message}
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor={`back-${card.id}`}>Back</Label>
              <Textarea
                id={`back-${card.id}`}
                placeholder="Enter the answer or explanation..."
                {...register("back")}
              />
              {errors.back && (
                <p className="text-sm text-destructive">
                  {errors.back.message}
                </p>
              )}
            </div>
            {formError && (
              <p className="text-sm text-destructive">{formError}</p>
            )}
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" type="button" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
