"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface PropertyFloorPlansAndPricingProps {
  propertyName?: string;
  developerName?: string;
  propertyType?: string;
}

const CONFIG_CARDS = [
  {
    bhk: "2 BHK",
    areaRange: "650 - 900 sqft (60.39 - 83.61 sqm)",
    priceRange: "₹ 1 - 1.25 Cr + Charges",
  },
  {
    bhk: "3 BHK",
    areaRange: "1100 - 1900 sqft (102.19 - 176.52 sqm)",
    priceRange: "₹ 2.25 - 3.6 Cr + Charges",
  },
  {
    bhk: "4 BHK",
    areaRange: "1900 - 2700 sqft (176.52 - 250.84 sqm)",
    priceRange: "₹ 3.45 - 4.5 Cr + Charges",
  },
];

export function PropertyFloorPlansAndPricing({
  propertyType = "Villa",
}: PropertyFloorPlansAndPricingProps) {
  const router = useRouter();
  const [activeBhk, setActiveBhk] = useState<string>("2 BHK");

  return (
    <div className="my-8 space-y-3">
      <h2 className="font-heading font-extrabold text-xl text-slate-900 tracking-tight">
        2, 3, 4 BHK {propertyType}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {CONFIG_CARDS.map((cfg) => {
          const isSelected = activeBhk === cfg.bhk;
          const bhkNum = cfg.bhk.replace(/\D/g, "");
          return (
            <div
              key={cfg.bhk}
              onClick={() => {
                setActiveBhk(cfg.bhk);
                router.push(`/buy?bhk=${bhkNum}`);
              }}
              className={cn(
                "p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between select-none",
                isSelected
                  ? "bg-blue-50/40 border-primary ring-2 ring-primary/20 shadow-sm"
                  : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs"
              )}
            >
              <div>
                <h3 className="font-heading font-bold text-sm text-slate-900 mb-2">
                  {cfg.bhk} {propertyType}
                </h3>
                <span className="text-[11px] font-semibold text-slate-500 uppercase block tracking-wider">
                  Super Built-up Area
                </span>
                <div className="flex items-center gap-1 text-xs font-bold text-slate-800 mt-0.5">
                  <span className="line-clamp-1">{cfg.areaRange}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                </div>
              </div>

              <div className="pt-3 mt-3 border-t border-slate-100 font-heading font-extrabold text-sm text-slate-900">
                <span>{cfg.priceRange}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
