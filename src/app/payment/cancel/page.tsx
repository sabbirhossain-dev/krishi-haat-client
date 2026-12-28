import Link from "next/link";
import { Ban, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function PaymentCancelPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/12 text-amber-600">
            <Ban className="h-8 w-8" />
          </div>
          <CardTitle className="text-2xl">Payment Cancelled</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <p className="text-sm text-muted-foreground">
            You cancelled the Stripe checkout session. Nothing was charged to your card.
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
