"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, PhoneCall, Search, MapPin } from "lucide-react";
import { BrandLogo } from "@/components/common/BrandLogo";
import { Button } from "@/components/ui/button";
import { MobileNav } from "./MobileNav";
import { ContactModal } from "./ContactModal";
import { MegaMenu, MegaMenuCategory } from "./MegaMenu";
import { useUiStore } from "@/store/useUiStore";
import { useCityStore } from "@/store/useCityStore";
import { useStates } from "@/hooks/queries/useStates";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import { propertyService } from "@/services/property.service";
import { INDIAN_STATES } from "@/constants/indianStates";
import { cn } from "@/lib/utils";

interface NavCategoryLink {
  id: MegaMenuCategory;
  label: string;
  href: string;
  badge?: string;
  hasDropdown?: boolean;
}

const NAV_ITEMS: NavCategoryLink[] = [
  { id: "buy", label: "Buy", href: "/buy", hasDropdown: true },
  { id: "rent", label: "Rent", href: "/rent", hasDropdown: true },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [navSearch, setNavSearch] = useState("");
  const debouncedNavSearch = useDebouncedValue(navSearch, 250);
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState<MegaMenuCategory | null>(null);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const navContainerRef = useRef<HTMLDivElement>(null);
  const searchWrapperRef = useRef<HTMLDivElement>(null);
  const openContactModal = useUiStore((s) => s.openContactModal);
  const setSelectedCity = useCityStore((s) => s.setSelectedCity);
  const queryClient = useQueryClient();
  const { data: fetchedStates = [] } = useStates();
  const statesList = fetchedStates.length > 0 ? fetchedStates : INDIAN_STATES;

  // Prefetch main navigation routes & property lists for instant navigation
  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    router.prefetch("/buy");
    router.prefetch("/rent");
    router.prefetch("/search");
    router.prefetch("/contact");
  }, [pathname, router]);

  const matchingStates = useMemo(() => {
    const q = debouncedNavSearch.trim().toLowerCase();
    if (!q) return [];
    return statesList
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.hubCity.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [debouncedNavSearch, statesList]);

  // Debounced prefetch of property search results while typing
  useEffect(() => {
    const q = debouncedNavSearch.trim();
    if (q.length < 2) return;
    queryClient.prefetchQuery({
      queryKey: queryKeys.properties.filtered({ q }),
      queryFn: () => propertyService.getProperties({ q }),
    });
  }, [debouncedNavSearch, queryClient]);

  // Scroll listener for sticky shadow
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrolled(window.scrollY > 15);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close when clicked outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navContainerRef.current && !navContainerRef.current.contains(e.target as Node)) {
        setActiveMegaMenu(null);
      }
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMouseEnter = (cat: MegaMenuCategory) => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setActiveMegaMenu(cat);
  };

  const handleMouseLeave = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setActiveMegaMenu(null);
    }, 200);
  };

  const handleNavSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    const trimmed = navSearch.trim();
    if (!trimmed) {
      router.push("/buy");
      return;
    }
    const exactState = statesList.find(
      (s) => s.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (exactState) {
      setSelectedCity(exactState.name, exactState.slug);
      router.push(`/buy?state=${encodeURIComponent(exactState.name)}`);
      return;
    }
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const handleStateClick = (stateItem: { name: string; slug: string }) => {
    setSelectedCity(stateItem.name, stateItem.slug);
    setNavSearch(stateItem.name);
    setSearchFocused(false);
    router.push(`/buy?state=${encodeURIComponent(stateItem.name)}`);
  };

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <header
        ref={navContainerRef}
        style={{ backgroundColor: "#ffffff" }}
        className={cn(
          "sticky top-0 z-50 w-full bg-white transition-[box-shadow,border-color] duration-200",
          scrolled ? "shadow-md border-b border-slate-200/90" : "border-b border-slate-200/60"
        )}
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex h-16 sm:h-[68px] items-center justify-between gap-2 lg:gap-3 2xl:gap-4 relative">
          {/* Left: Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <BrandLogo />
          </div>

          {/* Center: Nav Links + Prominent Search Bar */}
          <div className="hidden md:flex items-center justify-center gap-2 lg:gap-4 flex-1 min-w-0 max-w-3xl mx-2">
            <nav className="flex items-center gap-0.5 lg:gap-1 shrink-0">
              {NAV_ITEMS.map((item) => {
                const isOpen = activeMegaMenu === item.id;
                return (
                  <div
                    key={item.label}
                    className="relative shrink-0"
                    onMouseEnter={() => {
                      handleMouseEnter(item.id);
                      const listingType = item.id === "rent" ? "rent" : "buy";
                      queryClient.prefetchQuery({
                        queryKey: queryKeys.properties.filtered({ listingType }),
                        queryFn: () => propertyService.getProperties({ listingType }),
                      });
                    }}
                    onMouseLeave={handleMouseLeave}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setActiveMegaMenu(null)}
                      className={cn(
                        "relative flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[13px] 2xl:text-sm font-semibold transition-colors whitespace-nowrap shrink-0",
                        isOpen
                          ? "text-primary bg-blue-50"
                          : "text-slate-700 hover:text-primary hover:bg-slate-50"
                      )}
                    >
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 tracking-wider">
                          {item.badge}
                        </span>
                      )}
                      {item.hasDropdown && (
                        <ChevronDown
                          className={cn(
                            "h-3.5 w-3.5 text-slate-400 transition-transform duration-200 shrink-0",
                            isOpen && "rotate-180 text-primary"
                          )}
                        />
                      )}
                    </Link>
                  </div>
                );
              })}

              <Link
                href="/buy"
                onClick={() => setActiveMegaMenu(null)}
                className="hidden xl:inline-flex px-2.5 py-1.5 rounded-lg text-[13px] 2xl:text-sm font-semibold text-slate-700 hover:text-primary hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                All Properties
              </Link>
            </nav>

            {/* Center Search Bar with State Autocomplete */}
            <div
              ref={searchWrapperRef}
              className="relative flex-1 min-w-[180px] max-w-md lg:max-w-lg"
            >
              <form
                onSubmit={handleNavSearchSubmit}
                className="relative flex items-center w-full"
              >
                <Search className="absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={navSearch}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setNavSearch(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search state, locality, or property..."
                  aria-label="Search properties or states"
                  className="w-full h-10 pl-10 pr-20 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white focus:bg-white text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-colors"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 h-7 px-3 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition-colors"
                >
                  Search
                </button>
              </form>

              {searchFocused && matchingStates.length > 0 && (
                <div className="smooth-dropdown absolute left-0 right-0 top-full mt-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg z-50 max-h-64 overflow-y-auto custom-scrollbar">
                  <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Matching States &amp; UTs
                  </div>
                  {matchingStates.map((st) => (
                    <button
                      key={st.slug}
                      type="button"
                      onClick={() => handleStateClick(st)}
                      className="flex w-full items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-slate-800 hover:bg-tint hover:text-primary transition-colors text-left"
                    >
                      <span className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span>{st.name}</span>
                      </span>
                      <span className="text-[11px] font-normal text-slate-400">
                        {st.hubCity}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Action Buttons (Book Visit + Mobile Menu) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Book Site Visit / Contact Us CTA */}
            <Button
              asChild
              size="sm"
              className="hidden sm:inline-flex items-center gap-1.5 font-bold text-xs h-9 px-3.5 shrink-0 whitespace-nowrap bg-primary hover:bg-primary-hover text-white shadow-sm rounded-lg"
            >
              <Link href="/contact">
                <PhoneCall className="h-3.5 w-3.5" />
                <span>Book Visit</span>
              </Link>
            </Button>

            {/* Mobile Hamburger Drawer */}
            <MobileNav />
          </div>

          {/* 99acres-Style Mega-Menu Dropdown */}
          {activeMegaMenu && (
            <div
              onMouseEnter={() => {
                if (closeTimeoutRef.current) {
                  clearTimeout(closeTimeoutRef.current);
                  closeTimeoutRef.current = null;
                }
              }}
              onMouseLeave={handleMouseLeave}
              className="absolute left-0 right-0 top-full w-full"
            >
              <MegaMenu
                initialCategory={activeMegaMenu}
                onClose={() => setActiveMegaMenu(null)}
              />
            </div>
          )}
        </div>
      </header>

      {/* Global Modals */}
      <ContactModal />
    </>
  );
}
