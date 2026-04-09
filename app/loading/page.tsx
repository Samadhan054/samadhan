import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

export default function LoadingPage() {
  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-8">
      <Card className="w-full max-w-md border-none shadow-2xl overflow-hidden">
        <div className="h-2 w-full bg-muted relative overflow-hidden">
          <div className="absolute inset-0 bg-primary animate-loading-progress w-1/3" />
        </div>
        <CardContent className="p-8 space-y-6">
          <div className="flex items-center gap-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
          <div className="flex justify-center pt-4">
            <p className="text-sm font-medium animate-pulse text-muted-foreground">
              Generating your quiz...
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
