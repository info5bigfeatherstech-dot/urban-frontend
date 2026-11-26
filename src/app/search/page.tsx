"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PropertyCard } from "@/components/cards/PropertyCard";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/ErrorState";
import { useProperties } from "@/hooks/queries/useProperties";

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";
  const tab = searchParams.get("tab") || "buy";
  const city = searchParams.get("city") || (q ? "" : "delhi-ncr");
  const localities = searchParams.get("localities");
  const propertyType = searchParams.get("type");
  const minBudget = searchParams.get("minBudget");
  const maxBudget = searchParams.get("maxBudget");
  const bhk = searchParams.get("bhk");
  const filters = searchParams.get("filters");

  const {
    data: matchingProperties = [],
    isLoading,
    isError,
    refetch,
  } = useProperties({
    tab: q ? undefined : tab,
    city: city || undefined,
    type: propertyType || undefined,
    minBudget: minBudget || undefined,
    maxBudget: maxBudget || undefined,
    bhk: bhk || undefined,
    localities: localities || undefined,
    filters: filters || undefined,
    q: q || undefined,
  });

  return (
    <div className="container mx-auto px-4 py-12 sm:py-16">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="sm" className="gap-1.5">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Home</span>
            </Link>
          </Button>
          <Badge variant="secondary" className="uppercase font-bold">
            Search Results ({tab.toUpperCase()})
          </Badge>
        </div>

        {/* Matching Properties Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-ink">
              Properties{" "}
              {q ? (
                <>
                  matching <span className="text-primary">&quot;{q}&quot;</span>
                </>
              ) : (
                <>
                  in <span className="text-primary capitalize">{city.replace(/-/g, " ")}</span>
                </>
              )}{" "}
              <span className="text-sm font-semibold text-muted">
                ({matchingProperties.length} found)
              </span>
            </h2>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex flex-col rounded-2xl border border-border p-4 space-y-4 bg-white">
                  <Skeleton className="aspect-[16/10] w-full rounded-xl" />
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-9 w-full rounded-lg" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <ErrorState onRetry={() => refetch()} />
          ) : matchingProperties.length === 0 ? (
            <div className="p-12 rounded-2xl border border-border bg-white text-center space-y-2.5">
              <p className="text-base font-bold text-ink">
                We don&apos;t have properties there for now
              </p>
              <p className="text-sm text-muted">
                Soon we will add verified listings matching your search.
              </p>
              <div className="pt-1">
                <Button asChild variant="outline" size="sm">
                  <Link href="/buy">Browse All Properties</Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {matchingProperties.map((prop) => (
                <PropertyCard key={prop.id} property={prop} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="container p-12 text-center">Loading search results...</div>}>
      <SearchResultsContent />
    </Suspense>
  );
}
