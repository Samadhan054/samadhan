"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Home, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { QuizQuestion } from "@/components/QuizQuestion";
import type { QuizItem } from "@/lib/ai";

interface QuizClientProps {
  initialQuestions: QuizItem[] | null;
}

export function QuizClient({ initialQuestions }: QuizClientProps) {
  const router = useRouter();
  const questions = initialQuestions ?? [];
  const totalSteps = questions.length;

  const [currentStep, setCurrentStep] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<(string | null)[]>(
    Array(totalSteps).fill(null)
  );
  const [showFeedback, setShowFeedback] = useState(false);

  /* ── Empty state ── */
  if (!initialQuestions || initialQuestions.length === 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6 p-6">
        <div className="text-center space-y-2">
          <p className="text-xl font-semibold">No quiz data found</p>
          <p className="text-muted-foreground text-sm">Go back and generate a new quiz first.</p>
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

  const question = questions[currentStep];
  const progress = ((currentStep + 1) / totalSteps) * 100;
  const currentSelected = selectedAnswers[currentStep] ?? undefined;
  const correctOption = question.options[question.correctIndex];
  const isLastQuestion = currentStep === totalSteps - 1;
  const isCorrect = currentSelected === correctOption;

  function handleSelect(option: string) {
    if (showFeedback) return;
    const updated = [...selectedAnswers];
    updated[currentStep] = option;
    setSelectedAnswers(updated);
    setShowFeedback(true);
  }

  function handleNext() {
    setShowFeedback(false);
    if (currentStep < totalSteps - 1) {
      setCurrentStep((p) => p + 1);
    } else {
      const score = selectedAnswers.reduce<number>((acc, selected, idx) => {
        if (selected === null) return acc;
        return questions[idx].options.indexOf(selected) === questions[idx].correctIndex
          ? acc + 1
          : acc;
      }, 0);
      router.push(`/results?score=${score}&total=${totalSteps}&mode=quiz`);
    }
  }

  function handlePrev() {
    if (currentStep > 0) {
      setShowFeedback(!!selectedAnswers[currentStep - 1]);
      setCurrentStep((p) => p - 1);
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col p-4 sm:p-6 md:p-8 max-w-5xl mx-auto">

      {/* ── Header ── */}
      <div className="flex items-center gap-3 sm:gap-6 mb-8 sm:mb-12">
        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
          <span className="text-xs sm:text-sm font-medium text-muted-foreground shrink-0 tabular-nums">
            {currentStep + 1}/{totalSteps}
          </span>
          <Progress value={progress} className="h-2 sm:h-3 flex-1" />
          <span className="text-xs sm:text-sm font-medium text-muted-foreground shrink-0 tabular-nums">
            {Math.round(progress)}%
          </span>
        </div>
        <Link href="/" className="shrink-0">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs sm:text-sm">
            <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">New Quiz</span>
            <span className="sm:hidden">New</span>
          </Button>
        </Link>
      </div>

      {/* ── Question area ── */}
      <div className="flex-1 flex flex-col justify-center py-4 sm:py-8">
        <QuizQuestion
          question={question.question}
          options={question.options}
          onSelect={handleSelect}
          selectedOption={currentSelected}
        />

        {/* Feedback */}
        {showFeedback && (
          <div
            className={`mt-5 sm:mt-6 max-w-2xl mx-auto w-full rounded-xl px-4 sm:px-5 py-3 sm:py-4 text-sm border-2 transition-all animate-in fade-in slide-in-from-bottom-2 duration-300 ${
              isCorrect
                ? "border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-400"
                : "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-400"
            }`}
          >
            <p className="font-semibold mb-1 text-sm sm:text-base">
              {isCorrect
                ? "✓ Correct!"
                : `✗ Incorrect — Answer: ${correctOption}`}
            </p>
            <p className="text-muted-foreground text-xs leading-relaxed">
              {question.explanation}
            </p>
          </div>
        )}
      </div>

      {/* ── Navigation ── */}
      <div className="flex items-center justify-between mt-4 pt-4 border-t">
        <Button
          variant="ghost"
          disabled={currentStep === 0}
          onClick={handlePrev}
          className="gap-1.5 sm:gap-2 text-sm sm:text-lg px-4 sm:px-8 py-4 sm:py-6"
        >
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="hidden sm:inline">Previous</span>
          <span className="sm:hidden">Prev</span>
        </Button>

        {showFeedback ? (
          <Button
            onClick={handleNext}
            className="gap-1.5 sm:gap-2 text-sm sm:text-lg px-6 sm:px-12 py-4 sm:py-6 shadow-lg hover:scale-105 active:scale-100 transition-transform"
          >
            {isLastQuestion ? "See Results" : "Next"}
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </Button>
        ) : (
          <p className="text-xs text-muted-foreground italic">
            Select an answer to continue
          </p>
        )}
      </div>
    </div>
  );
}
