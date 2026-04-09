import { FlashcardClient } from "./flashcard-client";
import type { FlashcardItem } from "@/lib/ai";

interface FlashcardPageProps {
  searchParams: Promise<{ data?: string }>;
}

export default async function FlashcardPage({ searchParams }: FlashcardPageProps) {
  const { data } = await searchParams;

  let cards: FlashcardItem[] | null = null;
  if (data) {
    try {
      cards = JSON.parse(decodeURIComponent(data)) as FlashcardItem[];
    } catch {
      cards = null;
    }
  }

  return <FlashcardClient initialCards={cards} />;
}
