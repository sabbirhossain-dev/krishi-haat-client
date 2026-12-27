import Link from "next/link";
import { Sprout, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 text-center">
      <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-primary/10 text-primary border border-primary/20">
        <Sprout className="h-12 w-12" />
      </div>
      <p className="text-sm font-bold uppercase tracking-widest text-accent">404 Error</p>
      <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-foreground">
        This field hasn&apos;t been planted yet
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted-foreground">
        The harvest batch or page you are looking for could not be found or has already been moved.
      </p>
      <div className="mt-6">
        <Link href="/">
          <Button size="lg">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
