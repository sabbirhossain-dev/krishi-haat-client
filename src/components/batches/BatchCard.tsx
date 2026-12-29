"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, MapPin, Package, Store, ArrowRight } from "lucide-react";
import { Batch } from "@/types";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatBDT, formatDate } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

export function BatchCard({ batch, index = 0 }: { batch: Batch; index?: number }) {
  const { t } = useLanguage();
  const isSoldOut = batch.availableKg <= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
      whileHover={{ y: -4 }}
      className="h-full"
    >
      <Card className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lg">
        <div className="relative h-48 w-full overflow-hidden bg-muted">
          <img
            src={batch.image}
            alt={batch.title}
            onError={(e) => {
              e.currentTarget.src =
                "https://images.unsplash.com/photo-1553279768-865429fa0078?w=800&q=80";
            }}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
          <div className="absolute left-3 top-3 flex items-center gap-2">
            <Badge className="bg-card/90 text-foreground backdrop-blur-xs border-border">
              {batch.cropName}
            </Badge>
          </div>
          <div className="absolute right-3 top-3">
            {isSoldOut ? (
              <Badge variant="destructive" className="shadow-sm">
                {t.soldOut}
              </Badge>
            ) : (
              <Badge className="bg-primary text-primary-foreground shadow-sm">
                {batch.availableKg} kg {t.available}
              </Badge>
            )}
          </div>
        </div>

        <CardContent className="flex flex-1 flex-col justify-between p-5">
          <div>
            <h3 className="line-clamp-2 text-lg font-bold text-foreground">
              {batch.title}
            </h3>

            <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <Store className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="truncate font-medium text-foreground">
                  {batch.farmName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-accent shrink-0" />
                  {batch.district}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-primary shrink-0" />
                  {t.harvestDate}: {formatDate(batch.harvestDate)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-end justify-between border-t border-border pt-3">
            <div>
              <p className="text-xs text-muted-foreground">Price per kg</p>
              <p className="text-xl font-extrabold text-primary">
                {formatBDT(batch.pricePerKg)}
                <span className="text-xs font-normal text-muted-foreground">/kg</span>
              </p>
            </div>
            <div className="text-right text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Package className="h-3.5 w-3.5" />
                Min {batch.minOrderKg} kg
              </span>
            </div>
          </div>
        </CardContent>

        <CardFooter className="p-5 pt-0">
          <Link href={`/batches/${batch._id}`} className="w-full">
            <Button
              variant={isSoldOut ? "outline" : "default"}
              className="w-full"
            >
              {t.viewDetails}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
