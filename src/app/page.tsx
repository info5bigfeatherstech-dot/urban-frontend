import React from "react";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedShowcaseSection } from "@/components/home/FeaturedShowcaseSection";
import { ExplorePropertyTypes } from "@/components/home/ExplorePropertyTypes";
import { PopularCitiesSection } from "@/components/home/PopularCitiesSection";
import { ReadyToMoveSection } from "@/components/home/ReadyToMoveSection";
import { RentalShowcaseSection } from "@/components/home/RentalShowcaseSection";
import { AdvisoryBannerSection } from "@/components/home/AdvisoryBannerSection";

export default function HomePage() {
  return (
    <div className="flex flex-col w-full">
      {/* 1. HERO with floating SearchCard */}
      <HeroSection />

      {/* 2. HANDPICKED SIGNATURE PROPERTIES (Interactive Filter Showcase) */}
      <FeaturedShowcaseSection />

      {/* 3. EXPLORE BY PROPERTY TYPE */}
      <ExplorePropertyTypes />

      {/* 4. READY TO MOVE PROPERTIES CAROUSEL */}
      <ReadyToMoveSection />

      {/* 5. VERIFIED RENTALS SHOWCASE CAROUSEL */}
      <RentalShowcaseSection />

      {/* 6. POPULAR CITIES */}
      <PopularCitiesSection />

      {/* 7. URBANEST CONCIERGE CONSULTATION BANNER */}
      <AdvisoryBannerSection />
    </div>
  );
}
