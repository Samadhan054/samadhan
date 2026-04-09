"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";

interface FlashcardProps {
  front: string;
  back: string;
}

export function Flashcard({ front, back }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      className="perspective-1000 w-full max-w-md aspect-[3/4] cursor-pointer group"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div
        className={`relative w-full h-full duration-500 preserve-3d transition-transform ${
          isFlipped ? "rotate-y-180" : ""
        }`}
      >
        {/* Front */}
        <Card className="absolute inset-0 backface-hidden flex flex-col items-center justify-center p-8 text-center shadow-xl border-2">
          <p className="text-2xl font-medium">{front}</p>
          <p className="mt-auto text-sm text-muted-foreground">Tap to flip</p>
        </Card>

        {/* Back */}
        <Card className="absolute inset-0 backface-hidden flex flex-col items-center justify-center p-8 text-center shadow-xl border-2 bg-muted rotate-y-180">
          <p className="text-2xl font-medium">{back}</p>
          <p className="mt-auto text-sm text-muted-foreground">Tap to flip</p>
        </Card>
      </div>
    </div>
  );
}
