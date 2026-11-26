"use client";

import React from "react";
import { PropertyCard } from "@/components/cards/PropertyCard";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/ErrorState";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "@/components/ui/carousel";
import { useProperties } from "@/hooks/queries/useProperties";

export function RentalShowcaseSection() {
  const { data: rentalProperties = [], isLoading, isError, refetch } = useProperties({
    listingType: "rent",
  });

  if (!isLoading && !isError && rentalProperties.length === 0) return null;

  return (
    <section className="py-14 sm:py-20 bg-white border-t border-border/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          badge="Verified Rentals"
          title="Move-In Ready Homes for Rent"
          subtitle="Explore furnished and semi-furnished apartments, builder floors, and serviced homes with transparent monthly rents."
          viewAllHref="/rent"
          viewAllText="View All Rentals"
        />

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
          <Carousel
            opts={{
              align: "start",
              loop: false,
            }}
            className="w-full relative"
          >
            <CarouselContent className="-ml-4 sm:-ml-6">
              {rentalProperties.map((property) => (
                <CarouselItem
                  key={property.id}
                  className="pl-4 sm:pl-6 basis-full sm:basis-1/2 lg:basis-1/3"
                >
                  <PropertyCard property={property} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="hidden sm:block">
              <CarouselPrevious />
              <CarouselNext />
            </div>
          </Carousel>
        )}
      </div>
    </section>
  );
}
