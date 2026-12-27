import { Sprout } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 p-8">
      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary animate-pulse">
        <Sprout className="h-7 w-7 animate-bounce" />
      </div>
      <div className="space-y-1 text-center">
        <p className="text-sm font-semibold text-foreground">Loading KrishiHaat...</p>
        <p className="text-xs text-muted-foreground">Fetching fresh harvest data</p>
      </div>
    </div>
  );
}
