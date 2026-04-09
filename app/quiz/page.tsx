import { QuizClient } from "./quiz-client";
import type { QuizItem } from "@/lib/ai";

interface QuizPageProps {
  searchParams: Promise<{ data?: string }>;
}

export default async function QuizPage({ searchParams }: QuizPageProps) {
  const { data } = await searchParams;

  let questions: QuizItem[] | null = null;
  if (data) {
    try {
      questions = JSON.parse(decodeURIComponent(data)) as QuizItem[];
    } catch {
      questions = null;
    }
  }

  return <QuizClient initialQuestions={questions} />;
}
