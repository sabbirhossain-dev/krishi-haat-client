"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from "lucide-react";
import { Batch } from "@/types";
import { apiFetch } from "@/lib/api";
import { BD_DISTRICTS, CROP_CATEGORIES } from "@/lib/districts";
import { BatchCard } from "@/components/batches/BatchCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";

function BatchesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage();

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const district = searchParams.get("district") || "";
  const sort = searchParams.get("sort") || "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("status", "open");
    params.set("limit", "9");
    params.set("page", String(page));
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (district) params.set("district", district);
    if (sort) params.set("sort", sort);

    setLoading(true);
    apiFetch<{ batches: Batch[]; total: number; page: number; totalPages: number }>(
      `/api/batches?${params.toString()}`
    )
      .then((res) => {
        setBatches(res.batches || []);
        setTotal(res.total || 0);
        setTotalPages(res.totalPages || 1);
      })
      .catch(() => {
        setBatches([]);
        setTotal(0);
        setTotalPages(1);
      })
      .finally(() => setLoading(false));
  }, [search, category, district, sort, page]);

  const updateQuery = (updates: Record<string, string>, resetPage = true) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v) params.set(k, v);
      else params.delete(k);
    });
    if (resetPage) {
      params.set("page", "1");
    }
    router.push(`/batches?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateQuery({ search: searchInput.trim() });
  };

  const resetAll = () => {
    setSearchInput("");
    router.push("/batches");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-foreground">{t.batchesHeading}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Browse {total} open harvest batches ready for farm-to-home pre-order
        </p>
      </div>

      {/* Filters & Search */}
      <div className="mb-8 rounded-2xl border border-border bg-card p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <form onSubmit={handleSearchSubmit} className="md:col-span-4 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t.batchesSearchPlaceholder}
                className="pl-9"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
            <Button type="submit" variant="secondary">
              {t.searchBtn}
            </Button>
          </form>

          <div className="md:col-span-3">
            <Select
              value={category}
              onChange={(e) => updateQuery({ category: e.target.value })}
            >
              <option value="">{t.allCategories}</option>
              {CROP_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
          </div>

          <div className="md:col-span-3">
            <Select
              value={district}
              onChange={(e) => updateQuery({ district: e.target.value })}
            >
              <option value="">{t.allDistricts}</option>
              {BD_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select
              value={sort}
              onChange={(e) => updateQuery({ sort: e.target.value })}
            >
              <option value="">Sort: Latest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="harvest-asc">Harvest Date: Soonest</option>
            </Select>
          </div>
        </div>

        {(search || category || district || sort) && (
          <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Showing filtered results ({total} found)
            </span>
            <button
              type="button"
              onClick={resetAll}
              className="font-semibold text-primary hover:underline cursor-pointer"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-96 animate-pulse rounded-2xl border border-border bg-card"
            />
          ))}
        </div>
      ) : batches.length === 0 ? (
        <EmptyState
          title="No matching harvest batches found"
          description="Try adjusting your search keywords, crop category, or district filter."
          action={<Button onClick={resetAll}>Reset Filters</Button>}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch, idx) => (
              <BatchCard key={batch._id} batch={batch} index={idx} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => updateQuery({ page: String(page - 1) }, false)}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Button
                  key={p}
                  variant={p === page ? "default" : "outline"}
                  size="sm"
                  onClick={() => updateQuery({ page: String(p) }, false)}
                >
                  {p}
                </Button>
              ))}

              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => updateQuery({ page: String(page + 1) }, false)}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function BatchesPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10">Loading batches...</div>}>
      <BatchesContent />
    </Suspense>
  );
}
