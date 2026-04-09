"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Home, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Flashcard } from "@/components/Flashcard";
import type { FlashcardItem } from "@/lib/ai";
import { cn } from "@/lib/utils";

interface FlashcardClientProps {
  initialCards: FlashcardItem[] | null;
}

export function FlashcardClient({ initialCards }: FlashcardClientProps) {
  const cards = initialCards ?? [];
  const total = cards.length;
  const [activeIndex, setActiveIndex] = useState(0);

  /* ── Empty state ── */
  if (!initialCards || initialCards.length === 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6 p-6">
        <div className="text-center space-y-2">
          <p className="text-xl font-semibold">No flashcard data found</p>
          <p className="text-muted-foreground text-sm">Go back and generate flashcards first.</p>
        </div>
        <Link href="/">
          <Button className="gap-2">
            <Home className="w-4 h-4" />
            Go Home
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col p-4 sm:p-6 md:p-8 max-w-5xl mx-auto">

      {/* ── Header: pill picker + new button ── */}
      <div className="flex items-start sm:items-center justify-between gap-4 mb-8 sm:mb-12">
        {/* Card number dots/pills — scroll on mobile */}
        <div className="flex gap-1.5 flex-wrap max-w-[calc(100%-120px)]">
          {Array.from({ length: total }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActiveIndex(i)}
              className={cn(
                "h-8 min-w-[2rem] px-2 rounded-lg text-xs font-bold border-2 transition-all",
                activeIndex === i
                  ? "bg-primary text-primary-foreground border-primary shadow-sm scale-110"
                  : "bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground"
              )}
            >
              {i + 1}
            </button>
          ))}
        </div>

        <Link href="/" className="shrink-0">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs sm:text-sm">
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New Cards</span>
            <span className="sm:hidden">New</span>
          </Button>
        </Link>
      </div>

      {/* ── Card display ── */}
      <div className="flex-1 flex items-center justify-center py-6 sm:py-12 relative">
        {/* Stack shadow cards */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-xs sm:max-w-md aspect-[3/4] border-2 rounded-xl scale-95 opacity-20 -rotate-3 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-xs sm:max-w-md aspect-[3/4] border-2 rounded-xl scale-95 opacity-20 rotate-3 pointer-events-none" />

        <Flashcard
          front={cards[activeIndex].front}
          back={cards[activeIndex].back}
        />
      </div>

      {/* ── Progress indicator ── */}
      <div className="flex justify-center mb-3">
        <div className="flex gap-1">
          {Array.from({ length: total }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-1 rounded-full transition-all duration-300",
                i === activeIndex
                  ? "w-6 bg-primary"
                  : i < activeIndex
                  ? "w-2 bg-primary/40"
                  : "w-2 bg-border"
              )}
            />
          ))}
        </div>
      </div>

      {/* ── Navigation ── */}
      <div className="flex items-center justify-between pt-4 border-t">
        <Button
          variant="ghost"
          disabled={activeIndex === 0}
          onClick={() => setActiveIndex((p) => p - 1)}
          className="gap-1.5 sm:gap-2 text-sm sm:text-lg px-4 sm:px-8 py-4 sm:py-6 underline-offset-4 hover:underline"
        >
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          Prev
        </Button>

        <span className="text-sm font-medium text-muted-foreground tabular-nums">
          {activeIndex + 1} / {total}
        </span>

        <Button
          disabled={activeIndex === total - 1}
          onClick={() => setActiveIndex((p) => p + 1)}
          className="gap-1.5 sm:gap-2 text-sm sm:text-lg px-6 sm:px-12 py-4 sm:py-6 shadow-lg"
        >
          Next
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
        </Button>
      </div>
    </div>
  );
}
