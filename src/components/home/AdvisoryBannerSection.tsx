"use client";

import React from "react";
import Link from "next/link";
import { PhoneCall, CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUiStore } from "@/store/useUiStore";

export function AdvisoryBannerSection() {
  const openContactModal = useUiStore((s) => s.openContactModal);

  return (
    <section className="py-14 sm:py-20 bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-dark text-white p-6 sm:p-10 lg:p-12 border border-white/10 shadow-floating flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-accent bg-white/10 px-3 py-1 rounded-full border border-white/10">
              UrbanNest Concierge
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-extrabold tracking-tight text-white">
              Need Help Finding the Right Property?
            </h2>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed">
              Connect with a dedicated property advisor for verified shortlists, RERA title checks, and complimentary site visits across all 36 states &amp; UTs.
            </p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs sm:text-sm text-white/85">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-accent shrink-0" />
                Verified Title Checks
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-accent shrink-0" />
                Complimentary Site Visits
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-accent shrink-0" />
                Zero-Spam Advisory
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <Button
              size="lg"
              onClick={() =>
                openContactModal({
                  id: "advisory-concierge",
                  name: "Free Property Consultation",
                  builderName: "UrbanNest Property Advisors",
                })
              }
              className="gap-2 bg-accent hover:bg-accent-hover text-ink font-bold shadow-md"
            >
              <PhoneCall className="h-4 w-4" />
              <span>Schedule Free Consultation</span>
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="gap-2 bg-white/10 hover:bg-white/20 text-white border-white/20 font-semibold"
            >
              <Link href="/buy">
                <span>Browse All Properties</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
