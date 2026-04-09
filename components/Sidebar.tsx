import { History, UserCircle, LayoutDashboard } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const mockHistory = [
  "History of France",
  "Photosynthesis Basics",
  "React Hooks Guide",
  "Quantum Computing",
];

export function Sidebar() {
  return (
    <div className="w-64 h-screen border-r bg-card flex flex-col p-4">
      <div className="flex items-center gap-2 mb-8">
        <div className="p-2 bg-primary rounded-lg">
          <LayoutDashboard className="w-5 h-5 text-primary-foreground" />
        </div>
        <h1 className="text-xl font-bold">Quizzy</h1>
      </div>

      <div className="flex-1 space-y-4">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">History</h2>
        <div className="space-y-1">
          {mockHistory.map((item, i) => (
            <Button
              key={i}
              variant="ghost"
              className="w-full justify-start font-normal text-sm overflow-hidden text-ellipsis whitespace-nowrap"
            >
              <History className="w-4 h-4 mr-2 shrink-0" />
              {item}
            </Button>
          ))}
        </div>
      </div>

      <div className="mt-auto pt-4 border-t">
        <Button variant="ghost" className="w-full justify-start gap-2 px-2">
          <UserCircle className="w-6 h-6" />
          <span className="font-medium">Account</span>
        </Button>
      </div>
    </div>
  );
}
