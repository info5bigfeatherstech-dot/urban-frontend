"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Home, Search, SlidersHorizontal, X } from "lucide-react";
import { PropertyCard } from "@/components/cards/PropertyCard";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/ErrorState";
import { useProperties } from "@/hooks/queries/useProperties";
import { useStates } from "@/hooks/queries/useStates";
import { usePropertyTypes } from "@/hooks/queries/usePropertyTypes";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { INDIAN_STATES } from "@/constants/indianStates";
import {
  BUY_BUDGET_MIN_OPTIONS,
  BUY_BUDGET_MAX_OPTIONS,
  RENT_BUDGET_MIN_OPTIONS,
  RENT_BUDGET_MAX_OPTIONS,
} from "@/constants/filters";
import { cn } from "@/lib/utils";

const BHK_FILTER_OPTIONS = [
  { label: "All", value: "all" },
  { label: "1 BHK", value: "1" },
  { label: "2 BHK", value: "2" },
  { label: "3 BHK", value: "3" },
  { label: "4 BHK", value: "4" },
  { label: "5+ BHK", value: "5+" },
];

const PROPERTY_TYPE_SELECT_OPTIONS = [
  { label: "All Property Types", value: "all" },
  { label: "Apartment / Flat", value: "Apartment / Flat" },
  { label: "Villa", value: "Villa" },
  { label: "House", value: "House" },
  { label: "Independent House / Villa", value: "Independent House / Villa" },
  { label: "Builder Floor", value: "Builder Floor" },
  { label: "Penthouse", value: "Penthouse" },
  { label: "Studio Apartment", value: "Studio Apartment" },
];

const QUICK_FILTER_ITEMS = [
  "Ready to Move",
  "RERA Approved",
  "Owner Properties",
];

function BuyPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const stateParam = searchParams.get("state") || "";
  const cityParam = searchParams.get("city") || "";
  const localityParam = searchParams.get("locality") || searchParams.get("localities") || "";
  const typeParam = searchParams.get("type") || "all";
  const bhkParam = searchParams.get("bhk") || "all";
  const minBudgetParam = searchParams.get("minBudget") || "";
  const maxBudgetParam = searchParams.get("maxBudget") || "";
  const statusParam = searchParams.get("status") || "";

  const [listingType, setListingType] = useState<"all" | "buy" | "rent" | "pg">("buy");
  const [selectedState, setSelectedState] = useState(stateParam);
  const [bhk, setBhk] = useState(bhkParam);
  const [propertyType, setPropertyType] = useState(typeParam || "all");
  const [minBudget, setMinBudget] = useState<number | null>(
    minBudgetParam ? Number(minBudgetParam) : null
  );
  const [maxBudget, setMaxBudget] = useState<number | null>(
    maxBudgetParam ? Number(maxBudgetParam) : null
  );
  const [quickFilters, setQuickFilters] = useState<string[]>(
    statusParam === "ready" ? ["Ready to Move"] : []
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const debouncedSearch = useDebouncedValue(searchQuery, 300);

  useEffect(() => {
    setSelectedState(stateParam);
  }, [stateParam]);

  useEffect(() => {
    setBhk(bhkParam || "all");
  }, [bhkParam]);

  useEffect(() => {
    setPropertyType(typeParam || "all");
  }, [typeParam]);

  const { data: fetchedStates = [] } = useStates();
  const { data: propertyTypesList = [] } = usePropertyTypes();
  const statesList = fetchedStates.length > 0 ? fetchedStates : INDIAN_STATES;
  const propertyTypeOptions = useMemo(() => {
    if (propertyTypesList.length === 0) return PROPERTY_TYPE_SELECT_OPTIONS;
    return [
      { label: "All Property Types", value: "all" },
      ...propertyTypesList.map((pt) => ({ label: pt.name, value: pt.name })),
    ];
  }, [propertyTypesList]);
  const stateOptions = useMemo(
    () => [
      { label: "All States & UTs", value: "" },
      ...statesList.map((s) => ({ label: s.name, value: s.name })),
    ],
    [statesList]
  );

  const minOptions =
    listingType === "rent" || listingType === "pg"
      ? RENT_BUDGET_MIN_OPTIONS
      : BUY_BUDGET_MIN_OPTIONS;
  const maxOptions =
    listingType === "rent" || listingType === "pg"
      ? RENT_BUDGET_MAX_OPTIONS
      : BUY_BUDGET_MAX_OPTIONS;

  const toggleQuickFilter = (item: string) => {
    setQuickFilters((prev) =>
      prev.includes(item) ? prev.filter((f) => f !== item) : [...prev, item]
    );
  };

  const resetAllFilters = () => {
    setListingType("buy");
    setSelectedState("");
    setBhk("all");
    setPropertyType("all");
    setMinBudget(null);
    setMaxBudget(null);
    setQuickFilters([]);
    setSearchQuery("");
    router.replace("/buy");
  };

  const {
    data: filtered = [],
    isLoading,
    isError,
    refetch,
  } = useProperties({
    listingType: listingType === "all" ? undefined : listingType,
    state: selectedState || undefined,
    city: cityParam || undefined,
    localities: localityParam || undefined,
    type: propertyType !== "all" ? propertyType : undefined,
    minBudget: minBudget ?? undefined,
    maxBudget: maxBudget ?? undefined,
    bhk: bhk !== "all" ? bhk : undefined,
    filters: quickFilters.length > 0 ? quickFilters.join(",") : undefined,
    q: debouncedSearch || undefined,
  });

  const activeHeading =
    bhk !== "all"
      ? `${bhk === "5+" ? "5+" : bhk} BHK Properties`
      : selectedState
      ? `Properties in ${selectedState}`
      : "Residential Homes & Flats";

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-slate-200/80 py-6 sm:py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-slate-900 font-semibold">{activeHeading}</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-primary text-xs font-bold mb-2">
                <Home className="h-4 w-4" />
                <span>Verified Residential Properties</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-heading font-bold text-slate-900 tracking-tight">
                {activeHeading}
              </h1>
              <p className="text-sm text-slate-600 mt-1 max-w-2xl">
                Filter by BHK, state, property type, and budget using the sidebar to find your ideal home.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
                className="lg:hidden gap-2"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>{mobileFiltersOpen ? "Hide Filters" : "Filters"}</span>
              </Button>

              <Button asChild variant="outline" size="sm" className="gap-2">
                <Link href="/">
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back to Home</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content: Left Filter Sidebar + Right Properties Grid */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Left Filter Sidebar */}
          <aside
            className={cn(
              "w-full lg:w-72 shrink-0 rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-5 lg:sticky lg:top-24",
              mobileFiltersOpen ? "block" : "hidden lg:block"
            )}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-slate-900">
                <SlidersHorizontal className="h-4 w-4 text-primary" />
                <span>Filters</span>
              </div>
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Reset All
              </button>
            </div>

            {/* Search Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Title, locality, city..."
                  className="w-full h-10 pl-9 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-primary text-slate-900"
                />
              </div>
            </div>

            {/* Listing Type */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Listing Type
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {(["buy", "rent", "pg", "all"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setListingType(mode);
                      setMinBudget(null);
                      setMaxBudget(null);
                    }}
                    className={cn(
                      "py-2 rounded-lg text-xs font-semibold border transition-colors",
                      listingType === mode
                        ? "bg-primary text-white border-primary"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-white"
                    )}
                  >
                    {mode === "buy"
                      ? "Buy"
                      : mode === "rent"
                      ? "Rent"
                      : mode === "pg"
                      ? "PG"
                      : "All"}
                  </button>
                ))}
              </div>
            </div>

            {/* Bedroom (BHK) Chips */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Bedroom (BHK)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {BHK_FILTER_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setBhk(opt.value)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors",
                      bhk === opt.value
                        ? "bg-primary text-white border-primary"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-white"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* State / UT */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                State / UT
              </label>
              <CustomSelect
                options={stateOptions}
                value={selectedState}
                onChange={(val) => setSelectedState(String(val))}
                placeholder="All States & UTs"
                className="h-10 text-xs"
              />
            </div>

            {/* Property Type */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Property Type
              </label>
              <CustomSelect
                options={propertyTypeOptions}
                value={propertyType}
                onChange={(val) => setPropertyType(String(val))}
                placeholder="All Property Types"
                className="h-10 text-xs"
              />
            </div>

            {/* Budget */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Budget Range
              </label>
              <div className="grid grid-cols-2 gap-2">
                <CustomSelect<number | null>
                  options={minOptions}
                  value={minBudget}
                  onChange={(val) => setMinBudget(val ?? null)}
                  placeholder="Min"
                  className="h-10 text-xs"
                />
                <CustomSelect<number | null>
                  options={maxOptions}
                  value={maxBudget}
                  align="right"
                  onChange={(val) => setMaxBudget(val ?? null)}
                  placeholder="Max"
                  className="h-10 text-xs"
                />
              </div>
            </div>

            {/* Quick Filters */}
            <div className="space-y-2 pt-1 border-t border-slate-100">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                Highlights
              </label>
              <div className="space-y-1.5">
                {QUICK_FILTER_ITEMS.map((item) => {
                  const checked = quickFilters.includes(item);
                  return (
                    <label
                      key={item}
                      className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleQuickFilter(item)}
                        className="rounded border-slate-300 text-primary"
                      />
                      <span>{item}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Right Column: Results */}
          <div className="flex-1 min-w-0 w-full">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <span className="text-sm font-bold text-slate-700">
                Showing <span className="text-primary">{filtered.length}</span> Properties
              </span>

              <div className="flex flex-wrap items-center gap-2">
                {bhk !== "all" && (
                  <button
                    type="button"
                    onClick={() => setBhk("all")}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-primary border border-blue-200 text-xs font-semibold hover:bg-blue-100 transition-colors"
                  >
                    <span>{bhk} BHK</span>
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                {selectedState && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedState("");
                      router.replace("/buy");
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-primary border border-blue-200 text-xs font-semibold hover:bg-blue-100 transition-colors"
                  >
                    <span>State: {selectedState}</span>
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                {cityParam && (
                  <button
                    type="button"
                    onClick={() => router.replace("/buy")}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-primary border border-blue-200 text-xs font-semibold hover:bg-blue-100 transition-colors capitalize"
                  >
                    <span>City: {cityParam.replace(/-/g, " ")}</span>
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                {localityParam && (
                  <button
                    type="button"
                    onClick={() => router.replace("/buy")}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-primary border border-blue-200 text-xs font-semibold hover:bg-blue-100 transition-colors"
                  >
                    <span>Locality: {localityParam}</span>
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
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
            ) : filtered.length === 0 ? (
              <div className="py-20 text-center bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
                <Home className="h-12 w-12 text-slate-300 mx-auto" />
                <h3 className="text-lg font-bold text-slate-800">
                  We don&apos;t have properties there for now
                </h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Soon we will add verified listings matching your filters.
                </p>
                <Button variant="outline" size="sm" onClick={resetAllFilters}>
                  Browse All Properties
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((prop) => (
                  <PropertyCard key={prop.id} property={prop} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BuyPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-16 text-center text-sm text-slate-500">
          Loading properties...
        </div>
      }
    >
      <BuyPageContent />
    </Suspense>
  );
}
