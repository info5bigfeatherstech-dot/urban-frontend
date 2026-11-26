"use client";

import React, { useMemo, useState } from "react";
import { PropertyCard } from "@/components/cards/PropertyCard";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/ErrorState";
import { useProperties } from "@/hooks/queries/useProperties";
import { cn } from "@/lib/utils";

type ShowcaseFilter = "featured" | "buy" | "rent" | "luxury" | "budget";

const FILTER_TABS: Array<{ id: ShowcaseFilter; label: string }> = [
  { id: "featured", label: "All Featured" },
  { id: "buy", label: "For Sale" },
  { id: "rent", label: "For Rent" },
  { id: "luxury", label: "Luxury (₹1.5 Cr+)" },
  { id: "budget", label: "Under ₹1 Cr" },
];

export function FeaturedShowcaseSection() {
  const [activeFilter, setActiveFilter] = useState<ShowcaseFilter>("featured");

  const queryFilters = useMemo(() => {
    switch (activeFilter) {
      case "buy":
        return { listingType: "buy" };
      case "rent":
        return { listingType: "rent" };
      case "luxury":
        return { listingType: "buy", minBudget: 15000000 };
      case "budget":
        return { listingType: "buy", maxBudget: 10000000 };
      case "featured":
      default:
        return { featured: true };
    }
  }, [activeFilter]);

  const { data: properties = [], isLoading, isError, refetch } = useProperties(queryFilters);
  const visibleProperties = properties.slice(0, 6);

  return (
    <section className="py-14 sm:py-20 bg-tint/40 border-b border-border/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          badge="Curated Portfolio"
          title="Handpicked Signature Properties"
          subtitle="Browse verified apartments, luxury villas, and move-in ready homes across India."
          viewAllHref={activeFilter === "rent" ? "/rent" : "/buy"}
          viewAllText="View All Properties"
        />

        {/* Interactive Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 hide-scrollbar">
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap border",
                  isActive
                    ? "bg-primary text-white border-primary shadow-sm"
                    : "bg-white text-ink border-border hover:bg-tint hover:border-primary/40"
                )}
              >
                {tab.label}
              </button>
            );
          })}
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
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
