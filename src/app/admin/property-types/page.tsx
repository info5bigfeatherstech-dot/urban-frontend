"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  usePropertyTypes,
  useCreatePropertyType,
  useDeletePropertyType,
} from "@/hooks/queries/usePropertyTypes";
import type { PropertyTypeItem } from "@/services/propertyType.service";
import { toast } from "@/store/useToastStore";

export default function AdminPropertyTypesPage() {
  const [newPropertyTypeName, setNewPropertyTypeName] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<PropertyTypeItem | null>(
    null
  );

  const { data: propertyTypesList = [], isLoading } = usePropertyTypes();
  const createMutation = useCreatePropertyType();
  const deleteMutation = useDeletePropertyType();

  const handleCreatePropertyType = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPropertyTypeName.trim();
    if (!trimmed) return;
    try {
      await createMutation.mutateAsync(trimmed);
      setNewPropertyTypeName("");
      toast.success("Property type added", trimmed);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to add property type";
      toast.error("Could not add property type", msg);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget._id);
      toast.success("Property type removed", deleteTarget.name);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(
        "Failed to remove property type",
        err instanceof Error ? err.message : deleteTarget.name
      );
    }
  };

  return (
    <AdminShell
      title="Property Types Manager"
      subtitle="Create and manage custom property types across the website."
    >
      <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div>
          <h2 className="font-heading font-extrabold text-lg text-slate-900">
            Add Property Type
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Create any custom property type (e.g. Farmhouse, Duplex, Co-living). It will immediately appear in all Property Type dropdowns.
          </p>
        </div>

        <form
          onSubmit={handleCreatePropertyType}
          className="flex flex-col sm:flex-row gap-3"
        >
          <Input
            required
            value={newPropertyTypeName}
            onChange={(e) => setNewPropertyTypeName(e.target.value)}
            placeholder="Enter property type name..."
            className="h-10 flex-1"
          />
          <Button
            type="submit"
            disabled={createMutation.isPending}
            className="h-10 gap-1.5 bg-primary hover:bg-primary-hover text-white font-bold shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>
              {createMutation.isPending ? "Adding..." : "Add Property Type"}
            </span>
          </Button>
        </form>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-heading font-bold text-sm text-slate-900">
            Available Property Types ({propertyTypesList.length})
          </h3>
        </div>

        {isLoading ? (
          <p className="text-xs text-slate-500 py-4">Loading property types...</p>
        ) : propertyTypesList.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">
            No property types added yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
            {propertyTypesList.map((pt) => (
              <div
                key={pt._id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                    {pt.name}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate">
                    {pt.slug}
                  </p>
                </div>
                {pt.isDefault ? (
                  <span className="px-2 py-0.5 rounded-md bg-slate-200/70 text-[10px] font-bold text-slate-500 shrink-0">
                    Default
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(pt)}
                    disabled={deleteMutation.isPending}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors shrink-0"
                    title="Delete Property Type"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-extrabold text-slate-900">
              Delete Property Type?
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            Are you sure you want to delete{" "}
            <span className="font-bold text-slate-900">
              {deleteTarget?.name}
            </span>
            ? This action cannot be undone.
          </p>
          <div className="flex items-center justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleteMutation.isPending}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleteMutation.isPending}
              className="rounded-xl font-bold"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminShell>
  );
}
