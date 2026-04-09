import { CheckCircle2, Home, RotateCcw, XCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScoreCircle } from "@/components/ScoreCircle";
import { Badge } from "@/components/ui/badge";

interface ResultsPageProps {
  searchParams: Promise<{
    score?: string;
    total?: string;
    mode?: string;
  }>;
}

export default async function ResultsPage({ searchParams }: ResultsPageProps) {
  const { score: scoreStr, total: totalStr, mode } = await searchParams;

  const score = scoreStr ? parseInt(scoreStr, 10) : 8;
  const total = totalStr ? parseInt(totalStr, 10) : 10;
  const isQuiz = mode !== "flashcard";

  const percentage = Math.round((score / total) * 100);

  let feedback: string;
  if (percentage >= 90) feedback = "Outstanding! 🎉";
  else if (percentage >= 70) feedback = "Great job! 👏";
  else if (percentage >= 50) feedback = "Good effort! Keep going 💪";
  else feedback = "Keep practicing — you've got this! 📚";

  return (
    <div className="min-h-screen bg-background p-8 max-w-3xl mx-auto flex flex-col">
      {/* Header */}
      <div className="mb-12">
        <Link href="/">
          <Button variant="outline" size="sm" className="gap-2">
            <Home className="w-4 h-4" />
            Home
          </Button>
        </Link>
      </div>

      {/* Score circle */}
      <div className="flex flex-col items-center mb-10">
        <ScoreCircle score={score} total={total} />
        <p className="mt-4 text-xl font-semibold text-center">{feedback}</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-12">
        <Card className="border bg-card">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-green-500">{score}</p>
            <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">Correct</p>
          </CardContent>
        </Card>
        <Card className="border bg-card">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-red-500">{total - score}</p>
            <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">Incorrect</p>
          </CardContent>
        </Card>
        <Card className="border bg-card">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold">{percentage}%</p>
            <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">Score</p>
          </CardContent>
        </Card>
      </div>

      {/* Review summary */}
      <div className="space-y-4 mb-12 flex-1">
        <h2 className="text-xl font-bold border-b pb-2">Summary</h2>
        <div className="flex gap-4 p-4 rounded-xl bg-card border group hover:shadow-md transition-shadow">
          <CheckCircle2 className="w-6 h-6 text-green-500 shrink-0 mt-1" />
          <div className="space-y-1">
            <p className="font-medium">You answered {score} out of {total} questions correctly.</p>
            <Badge variant="secondary" className="font-normal">
              Overall score: <span className="font-bold ml-1">{percentage}%</span>
            </Badge>
          </div>
        </div>

        {!isQuiz ? null : (
          <div className="flex gap-4 p-4 rounded-xl bg-card border group hover:shadow-md transition-shadow">
            <XCircle className="w-6 h-6 text-red-500 shrink-0 mt-1" />
            <div className="space-y-1">
              <p className="font-medium">{total - score} questions answered incorrectly.</p>
              <Badge variant="secondary" className="font-normal">
                Review incorrect answers by retrying the quiz.
              </Badge>
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-center gap-4 pt-8 border-t">
        <Link href="/">
          <Button variant="outline" className="gap-2 text-lg px-8 py-6 rounded-2xl">
            <Home className="w-5 h-5" />
            New Quiz
          </Button>
        </Link>
        <Link href="/">
          <Button className="gap-2 text-lg px-12 py-6 rounded-2xl shadow-xl hover:scale-105 transition-transform">
            <RotateCcw className="w-5 h-5" />
            Try Again
          </Button>
        </Link>
      </div>
    </div>
  );
}
