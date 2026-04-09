import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface QuizQuestionProps {
  question: string;
  options: string[];
  onSelect: (option: string) => void;
  selectedOption?: string;
}

export function QuizQuestion({ question, options, onSelect, selectedOption }: QuizQuestionProps) {
  const letters = ["A", "B", "C", "D"];

  return (
    <div className="space-y-8 w-full max-w-2xl mx-auto">
      <Card className="p-8 min-h-[200px] flex items-center justify-center text-center shadow-lg border-2">
        <h2 className="text-2xl font-medium">{question}</h2>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {options.map((option, i) => (
          <Button
            key={i}
            variant={selectedOption === option ? "default" : "outline"}
            className="h-16 text-lg justify-start md:justify-center px-6 transition-all border-2"
            onClick={() => onSelect(option)}
          >
            <span className="font-bold mr-2">{letters[i]}.</span>
            {option}
          </Button>
        ))}
      </div>
    </div>
  );
}
