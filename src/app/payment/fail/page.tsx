import Link from "next/link";
import { XCircle, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function PaymentFailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/12 text-destructive">
            <XCircle className="h-8 w-8" />
          </div>
          <CardTitle className="text-2xl">Payment Failed</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <p className="text-sm text-muted-foreground">
            Your payment could not be completed and nothing was charged. You can try placing your pre-order again.
          </p>
          <Link href="/batches">
            <Button className="w-full">
              <ArrowLeft className="h-4 w-4" />
              Back to Harvest Batches
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
