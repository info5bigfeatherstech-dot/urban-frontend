"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Building2, Layers, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { adminService } from "@/services/admin.service";
import { useAdminStore } from "@/store/useAdminStore";

interface AdminShellProps {
  title: string;
  subtitle: string;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}

export function AdminShell({
  title,
  subtitle,
  headerActions,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isAuthenticated = useAdminStore((s) => s.isAuthenticated);
  const admin = useAdminStore((s) => s.admin);
  const hasHydrated = useAdminStore((s) => s._hasHydrated);
  const logout = useAdminStore((s) => s.logout);

  useEffect(() => {
    if (hasHydrated && !isAuthenticated) {
      router.replace("/admin/login");
    }
  }, [hasHydrated, isAuthenticated, router]);

  if (!hasHydrated) {
    return (
      <div className="min-h-screen bg-slate-50/70 flex items-center justify-center">
        <div className="text-sm font-semibold text-slate-500">
          Loading admin dashboard...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const isPropertiesActive = pathname === "/admin";
  const isPropertyTypesActive = pathname?.startsWith("/admin/property-types");

  const handleLogout = async () => {
    try {
      await adminService.logout();
    } catch {
      // Ignore network errors during logout
    }
    logout();
    router.push("/admin/login");
  };

  return (
    <div className="min-h-screen w-full bg-slate-50/70 flex flex-col lg:flex-row">
      {/* Full-Height Left Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 p-4 flex flex-col justify-between lg:sticky lg:top-0 lg:h-screen">
        <div className="space-y-6">
          <div className="px-2 pt-1 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
                <Building2 className="h-4 w-4 shrink-0" />
                <span>UrbanNest Admin</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1 truncate">
                {admin?.email || "Admin"}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="lg:hidden shrink-0 gap-1.5 text-xs text-slate-700 h-8 px-2.5"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </Button>
          </div>

          <nav className="flex lg:flex-col gap-1.5">
            <Link
              href="/admin"
              className={`flex items-center gap-2.5 flex-1 lg:flex-initial px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors text-left ${
                isPropertiesActive
                  ? "bg-primary text-white shadow-sm"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Building2 className="h-4 w-4 shrink-0" />
              <span>Properties</span>
            </Link>
            <Link
              href="/admin/property-types"
              className={`flex items-center gap-2.5 flex-1 lg:flex-initial px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors text-left ${
                isPropertyTypesActive
                  ? "bg-primary text-white shadow-sm"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Layers className="h-4 w-4 shrink-0" />
              <span>Property Types</span>
            </Link>
          </nav>
        </div>

        <div className="hidden lg:block pt-4 border-t border-slate-100">
          <Button
            variant="outline"
            onClick={handleLogout}
            className="w-full justify-start gap-2 text-slate-700"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </Button>
        </div>
      </aside>

      {/* Full-Width Right Content Area */}
      <div className="flex-1 min-w-0 w-full flex flex-col">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-heading font-extrabold text-slate-900">
              {title}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          </div>

          <div className="flex items-center gap-2.5">
            {headerActions}
            <Button
              variant="outline"
              onClick={handleLogout}
              className="lg:hidden gap-1.5 text-slate-700"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </Button>
          </div>
        </header>

        <main className="flex-1 w-full p-4 sm:p-6 lg:p-8 space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
