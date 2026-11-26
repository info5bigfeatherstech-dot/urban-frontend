"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Trash2,
  Edit3,
  CheckCircle2,
  Star,
  ExternalLink,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CustomSelect } from "@/components/ui/custom-select";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useProperties,
  useCreateProperty,
  useUpdateProperty,
  useDeleteProperty,
} from "@/hooks/queries/useProperties";
import { useStates } from "@/hooks/queries/useStates";
import { usePropertyTypes } from "@/hooks/queries/usePropertyTypes";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { INDIAN_STATES } from "@/constants/indianStates";
import { adminService } from "@/services/admin.service";
import { toast } from "@/store/useToastStore";
import { Property } from "@/types/property";
import { formatPrice } from "@/lib/format";

interface PropertyFormState {
  title: string;
  listingType: "buy" | "rent";
  propertyType: string;
  price: string;
  bhk: string;
  baths: string;
  areaSqFt: string;
  state: string;
  city: string;
  locality: string;
  possessionStatus: string;
  furnishingStatus: string;
  postedBy: string;
  posterName: string;
  images: string[];
  imageUrlInput: string;
  isVerified: boolean;
  isFeatured: boolean;
}

const EMPTY_FORM: PropertyFormState = {
  title: "",
  listingType: "buy",
  propertyType: "",
  price: "",
  bhk: "",
  baths: "",
  areaSqFt: "",
  state: "",
  city: "",
  locality: "",
  possessionStatus: "Ready to Move",
  furnishingStatus: "Semi-Furnished",
  postedBy: "Owner",
  posterName: "UrbanNest Verified",
  images: [],
  imageUrlInput: "",
  isVerified: false,
  isFeatured: false,
};

const LISTING_TYPE_OPTIONS = [
  { label: "For Sale (Buy)", value: "buy" },
  { label: "For Rent", value: "rent" },
];

const PROPERTY_TYPE_OPTIONS = [
  { label: "Apartment / Flat", value: "Apartment / Flat" },
  { label: "Apartment", value: "Apartment" },
  { label: "Villa", value: "Villa" },
  { label: "House", value: "House" },
  { label: "Independent House / Villa", value: "Independent House / Villa" },
  { label: "Builder Floor", value: "Builder Floor" },
  { label: "Penthouse", value: "Penthouse" },
  { label: "Serviced Apartment", value: "Serviced Apartment" },
  { label: "Studio Apartment", value: "Studio Apartment" },
  { label: "Plot / Land", value: "Plot / Land" },
];

interface PropertyTableRowProps {
  property: Property;
  onToggleFlag: (p: Property, field: "isVerified" | "isFeatured") => void;
  onEdit: (p: Property) => void;
  onDelete: (p: Property) => void;
}

const PropertyTableRow = React.memo(function PropertyTableRow({
  property: p,
  onToggleFlag,
  onEdit,
  onDelete,
}: PropertyTableRowProps) {
  return (
    <tr className="hover:bg-slate-50/70">
      <td className="py-3.5 px-4">
        <div className="relative h-12 w-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
          <img
            src={
              p.images?.[0] ||
              "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400&auto=format&fit=crop&q=80"
            }
            alt={p.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
          {p.images && p.images.length > 1 && (
            <span className="absolute bottom-0.5 right-0.5 px-1 py-0.2 rounded bg-black/70 text-white text-[9px] font-bold">
              +{p.images.length - 1}
            </span>
          )}
        </div>
      </td>
      <td className="py-3.5 px-4">
        <div className="font-bold text-slate-900 line-clamp-1">{p.title}</div>
        <div className="text-xs text-slate-500">
          {p.bhk} BHK • {p.areaSqFt} sq.ft • {p.locality}
        </div>
      </td>
      <td className="py-3.5 px-4">
        <div className="font-semibold text-slate-800">{p.state}</div>
        <div className="text-xs text-slate-500">{p.city}</div>
      </td>
      <td className="py-3.5 px-4 whitespace-nowrap">
        <span className="text-xs font-semibold text-slate-700">
          {p.propertyType || "Apartment / Flat"}
        </span>
      </td>
      <td className="py-3.5 px-4">
        <Badge
          variant={p.listingType === "rent" ? "secondary" : "outline"}
          className="uppercase text-[10px]"
        >
          {p.listingType}
        </Badge>
      </td>
      <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
        {formatPrice(p.price, { isRent: p.listingType === "rent" })}
      </td>
      <td className="py-3.5 px-4">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleFlag(p, "isVerified")}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
              p.isVerified
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-slate-50 text-slate-500 border-slate-200"
            }`}
          >
            <CheckCircle2 className="h-3 w-3" />
            <span>Verified</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleFlag(p, "isFeatured")}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
              p.isFeatured
                ? "bg-amber-50 text-amber-700 border-amber-200"
                : "bg-slate-50 text-slate-500 border-slate-200"
            }`}
          >
            <Star className="h-3 w-3" />
            <span>Featured</span>
          </button>
        </div>
      </td>
      <td className="py-3.5 px-4 text-right whitespace-nowrap">
        <div className="inline-flex items-center gap-1.5">
          <Link
            href={`/properties/${p.id}`}
            target="_blank"
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-primary hover:bg-slate-50"
            title="View Property"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => onEdit(p)}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-primary hover:bg-slate-50"
            title="Edit Property"
          >
            <Edit3 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(p)}
            className="p-1.5 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50"
            title="Delete Property"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
});

export default function AdminDashboardPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 250);
  const [listingFilter, setListingFilter] = useState<"all" | "buy" | "rent">("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PropertyFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Property | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: properties = [], isLoading } = useProperties({
    listingType: listingFilter === "all" ? undefined : listingFilter,
  });
  const { data: fetchedStates = [] } = useStates();
  const statesList = fetchedStates.length > 0 ? fetchedStates : INDIAN_STATES;
  const stateSelectOptions = useMemo(
    () => statesList.map((s) => ({ label: s.name, value: s.name })),
    [statesList]
  );

  const createMutation = useCreateProperty();
  const updateMutation = useUpdateProperty();
  const deleteMutation = useDeleteProperty();

  const { data: propertyTypesList = [] } = usePropertyTypes();

  const propertyTypeSelectOptions = useMemo(
    () =>
      propertyTypesList.map((pt) => ({
        label: pt.name,
        value: pt.name,
      })),
    [propertyTypesList]
  );

  const filteredProperties = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return properties;
    return properties.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.locality.toLowerCase().includes(q)
    );
  }, [properties, debouncedSearch]);

  const stats = useMemo(() => {
    return {
      total: properties.length,
      buy: properties.filter((p) => p.listingType === "buy").length,
      rent: properties.filter((p) => p.listingType === "rent").length,
      featured: properties.filter((p) => p.isFeatured).length,
    };
  }, [properties]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = useCallback((p: Property) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      listingType: p.listingType === "rent" ? "rent" : "buy",
      propertyType: p.propertyType,
      price: String(p.price),
      bhk: String(p.bhk),
      baths: String(p.baths),
      areaSqFt: String(p.areaSqFt),
      state: p.state,
      city: p.city,
      locality: p.locality,
      possessionStatus: p.possessionStatus,
      furnishingStatus: p.furnishingStatus,
      postedBy: p.postedBy,
      posterName: p.posterName,
      images: Array.isArray(p.images) ? p.images : [],
      imageUrlInput: "",
      isVerified: p.isVerified,
      isFeatured: Boolean(p.isFeatured),
    });
    setFormError("");
    setModalOpen(true);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const matchedState = statesList.find((s) => s.name === form.state);
    const payload: Partial<Property> = {
      title: form.title,
      listingType: form.listingType,
      propertyType: form.propertyType || "Apartment / Flat",
      price: Number(form.price) || 0,
      bhk: Number(form.bhk) || 1,
      baths: Number(form.baths) || 1,
      areaSqFt: Number(form.areaSqFt) || 100,
      state: form.state,
      city: form.city || matchedState?.hubCity || form.state,
      locality: form.locality,
      possessionStatus: form.possessionStatus,
      furnishingStatus: form.furnishingStatus,
      postedBy: form.postedBy,
      posterName: form.posterName,
      images: form.images,
      isVerified: form.isVerified,
      isFeatured: form.isFeatured,
    };

    try {
      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, payload });
        toast.success("Property updated", form.title);
      } else {
        await createMutation.mutateAsync(payload);
        toast.success("Property added", form.title);
      }
      setModalOpen(false);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to save property";
      setFormError(msg);
      toast.error("Failed to save property", msg);
    }
  };

  const handleToggleFlag = useCallback(
    async (p: Property, field: "isVerified" | "isFeatured") => {
      const nextValue = !p[field];
      try {
        await updateMutation.mutateAsync({
          id: p.id,
          payload: { [field]: nextValue },
        });
        if (field === "isVerified") {
          toast.success(
            nextValue ? "Marked as Verified" : "Verification removed",
            p.title
          );
        } else {
          toast.success(
            nextValue ? "Added to Featured on Home" : "Removed from Featured",
            p.title
          );
        }
      } catch {
        toast.error("Failed to update status", p.title);
      }
    },
    [updateMutation]
  );

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const deletedTitle = deleteTarget.title;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
      toast.success("Property deleted", deletedTitle);
    } catch {
      toast.error("Failed to delete property", deletedTitle);
    }
  };

  const handleRemoveImageAt = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
    toast.info("Image removed");
  };

  const handleClearAllImages = () => {
    setForm((prev) => ({ ...prev, images: [] }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    toast.info("All images removed");
  };

  const handleAddImageUrl = () => {
    const trimmed = form.imageUrlInput.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, trimmed],
      imageUrlInput: "",
    }));
    toast.success("Image URL added");
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadingImage(true);
    setFormError("");

    try {
      const results = await Promise.all(
        files.map((file) => adminService.uploadImage(file))
      );
      const urls = results.map((r) => r.url);
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...urls],
      }));
      toast.success(
        `${urls.length} ${urls.length === 1 ? "image" : "images"} uploaded`
      );
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Image upload failed";
      setFormError(msg);
      toast.error("Image upload failed", msg);
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <AdminShell
      title="Property Inventory Manager"
      subtitle="Add, edit, verify, feature, and manage all property listings."
      headerActions={
        <Button
          onClick={openCreateModal}
          className="gap-1.5 bg-primary hover:bg-primary-hover text-white font-bold"
        >
          <Plus className="h-4 w-4" />
          <span>Add Property</span>
        </Button>
      }
    >
      {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
            <span className="text-xs font-semibold text-slate-500">Total Listings</span>
            <p className="text-2xl font-heading font-extrabold text-slate-900 mt-1">{stats.total}</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
            <span className="text-xs font-semibold text-slate-500">For Sale</span>
            <p className="text-2xl font-heading font-extrabold text-primary mt-1">{stats.buy}</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
            <span className="text-xs font-semibold text-slate-500">For Rent</span>
            <p className="text-2xl font-heading font-extrabold text-emerald-600 mt-1">{stats.rent}</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
            <span className="text-xs font-semibold text-slate-500">Featured</span>
            <p className="text-2xl font-heading font-extrabold text-amber-600 mt-1">{stats.featured}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, state, city, or locality..."
              className="pl-9"
            />
          </div>

          <div className="flex items-center gap-2">
            {(["all", "buy", "rent"] as const).map((tab) => (
              <Button
                key={tab}
                size="sm"
                variant={listingFilter === tab ? "default" : "outline"}
                onClick={() => setListingFilter(tab)}
                className="capitalize text-xs"
              >
                {tab === "all" ? "All" : tab === "buy" ? "For Sale" : "For Rent"}
              </Button>
            ))}
          </div>
        </div>

        {/* Properties Table */}
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px] font-bold">
                <tr>
                  <th className="py-3.5 px-4">Image</th>
                  <th className="py-3.5 px-4">Property</th>
                  <th className="py-3.5 px-4">State / City</th>
                  <th className="py-3.5 px-4">Property Type</th>
                  <th className="py-3.5 px-4">Listing</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-slate-500">
                      Loading properties...
                    </td>
                  </tr>
                ) : filteredProperties.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-slate-500">
                      No properties found.
                    </td>
                  </tr>
                ) : (
                  filteredProperties.map((p) => (
                    <PropertyTableRow
                      key={p.id}
                      property={p}
                      onToggleFlag={handleToggleFlag}
                      onEdit={openEditModal}
                      onDelete={setDeleteTarget}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      {/* Add / Edit Property Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-[660px]">
          <DialogHeader className="border-b border-slate-100 pb-3">
            <DialogTitle className="text-lg font-heading font-extrabold text-slate-900">
              {editingId ? "Edit Property Details" : "Add New Property"}
            </DialogTitle>
          </DialogHeader>

          {formError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
              {formError}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Property Title</label>
              <Input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Sun-drenched 3 BHK Luxury Apartment"
                className="h-10"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Listing Type</label>
                <CustomSelect
                  options={LISTING_TYPE_OPTIONS}
                  value={form.listingType}
                  onChange={(val) =>
                    setForm({ ...form, listingType: val as "buy" | "rent" })
                  }
                  className="h-10 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Property Type</label>
                <CustomSelect
                  options={propertyTypeSelectOptions}
                  value={form.propertyType}
                  onChange={(val) => setForm({ ...form, propertyType: String(val) })}
                  placeholder="Select Property Type"
                  className="h-10 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Price (₹)</label>
                <Input
                  type="number"
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="15000000"
                  className="h-10"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Area (sq.ft)</label>
                <Input
                  type="number"
                  required
                  value={form.areaSqFt}
                  onChange={(e) => setForm({ ...form, areaSqFt: e.target.value })}
                  placeholder="e.g. 1500"
                  className="h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">State / UT</label>
                <CustomSelect
                  options={stateSelectOptions}
                  value={form.state}
                  onChange={(val) => setForm({ ...form, state: String(val) })}
                  placeholder="Select State"
                  className="h-10 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Locality</label>
                <Input
                  required
                  value={form.locality}
                  onChange={(e) => setForm({ ...form, locality: e.target.value })}
                  placeholder="e.g. Bandra West, Pali Hill"
                  className="h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">BHK</label>
                <Input
                  type="number"
                  required
                  min={1}
                  value={form.bhk}
                  onChange={(e) => setForm({ ...form, bhk: e.target.value })}
                  placeholder="e.g. 3"
                  className="h-10"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Baths</label>
                <Input
                  type="number"
                  required
                  min={1}
                  value={form.baths}
                  onChange={(e) => setForm({ ...form, baths: e.target.value })}
                  placeholder="e.g. 2"
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-slate-700">
                  Property Images ({form.images.length})
                </label>
                <div className="flex items-center gap-2">
                  {form.images.length > 0 && !uploadingImage && (
                    <button
                      type="button"
                      onClick={handleClearAllImages}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-600 transition-colors"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Clear All</span>
                    </button>
                  )}
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 cursor-pointer transition-colors">
                    <Upload className="h-3.5 w-3.5 text-primary" />
                    <span>{uploadingImage ? "Uploading..." : "Upload from Computer"}</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageFileChange}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {form.images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {form.images.map((imgUrl, idx) => (
                    <div
                      key={`${imgUrl}-${idx}`}
                      className="relative h-24 rounded-xl overflow-hidden border border-slate-200 bg-slate-100"
                    >
                      <img
                        src={imgUrl}
                        alt={`Property image ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                      {idx === 0 && (
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-primary text-white text-[9px] font-bold uppercase">
                          Cover
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveImageAt(idx)}
                        aria-label={`Remove image ${idx + 1}`}
                        className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-black/65 hover:bg-black/80 text-white flex items-center justify-center transition-colors"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2">
                <Input
                  value={form.imageUrlInput}
                  onChange={(e) =>
                    setForm({ ...form, imageUrlInput: e.target.value })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddImageUrl();
                    }
                  }}
                  placeholder="Paste image URL and click Add..."
                  className="h-10 text-xs flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddImageUrl}
                  className="h-10 px-3 text-xs font-semibold shrink-0"
                >
                  Add URL
                </Button>
              </div>
            </div>

            {/* Status Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
                <div>
                  <span className="text-xs font-bold text-slate-900 block">
                    Verified Listing
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Show verified badge
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={form.isVerified}
                  onClick={() => setForm({ ...form, isVerified: !form.isVerified })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none ${
                    form.isVerified ? "bg-emerald-600" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      form.isVerified ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
                <div>
                  <span className="text-xs font-bold text-slate-900 block">
                    Featured on Home
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Highlight in showcase
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={form.isFeatured}
                  onClick={() => setForm({ ...form, isFeatured: !form.isFeatured })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none ${
                    form.isFeatured ? "bg-amber-500" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      form.isFeatured ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                className="bg-primary hover:bg-primary-hover text-white font-bold"
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Saving..."
                  : editingId
                  ? "Update Property"
                  : "Create Property"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle className="text-lg font-heading font-extrabold text-slate-900">
              Delete Property?
            </DialogTitle>
          </DialogHeader>

          <p className="text-sm text-slate-600 leading-relaxed">
            Are you sure you want to permanently delete{" "}
            <strong className="text-slate-900">{deleteTarget?.title}</strong>
            {deleteTarget?.state ? ` (${deleteTarget.state})` : ""}? This action cannot be undone.
          </p>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirmDelete}
              disabled={deleteMutation.isPending}
              className="bg-red-600 hover:bg-red-700 text-white font-bold"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete Property"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminShell>
  );
}
