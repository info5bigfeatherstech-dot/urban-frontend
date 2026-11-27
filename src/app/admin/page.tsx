"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Plus,
  Search,
  Trash2,
  Edit3,
  CheckCircle2,
  Star,
  ExternalLink,
  Loader2,
  Upload,
  Video,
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
  listingType: "buy" | "rent" | "pg";
  propertyType: string;
  price: string;
  priceUnit: "total" | "monthly" | "yearly";
  bhk: string;
  baths: string;
  areaSqFt: string;
  state: string;
  city: string;
  locality: string;
  fullAddress: string;
  pincode: string;
  possessionStatus: string;
  furnishingStatus: string;
  parking: string;
  balconies: string;
  ownershipType: string;
  amenities: string[];
  preferredTenants: string;
  pgSharingType: string;
  foodIncluded: boolean;
  petFriendly: boolean;
  nonVegAllowed: boolean;
  noticePeriod: string;
  postedBy: string;
  posterName: string;
  images: string[];
  imageUrlInput: string;
  videos: string[];
  isVerified: boolean;
  isFeatured: boolean;
  isAvailable: boolean;
}

interface PendingMediaItem {
  file: File;
  previewUrl: string;
}

const MAX_IMAGES_COUNT = 10;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEOS_COUNT = 2;
const MAX_VIDEO_BYTES = 200 * 1024 * 1024;
const MAX_VIDEO_SECONDS = 30;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readVideoDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    const objectUrl = URL.createObjectURL(file);
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(video.duration);
    };
    video.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read video metadata"));
    };
    video.src = objectUrl;
  });
}

const EMPTY_FORM: PropertyFormState = {
  title: "",
  listingType: "buy",
  propertyType: "",
  price: "",
  priceUnit: "total",
  bhk: "",
  baths: "",
  areaSqFt: "",
  state: "",
  city: "",
  locality: "",
  fullAddress: "",
  pincode: "",
  possessionStatus: "Ready to Move",
  furnishingStatus: "Semi-Furnished",
  parking: "1 Covered",
  balconies: "1",
  ownershipType: "Freehold",
  amenities: [],
  preferredTenants: "Any",
  pgSharingType: "Single",
  foodIncluded: false,
  petFriendly: false,
  nonVegAllowed: true,
  noticePeriod: "1 Month",
  postedBy: "Owner",
  posterName: "UrbanNest Verified",
  images: [],
  imageUrlInput: "",
  videos: [],
  isVerified: false,
  isFeatured: false,
  isAvailable: true,
};

const LISTING_TYPE_OPTIONS = [
  { label: "For Sale (Buy)", value: "buy" },
  { label: "For Rent", value: "rent" },
  { label: "PG / Co-living", value: "pg" },
];

const PRICE_UNIT_OPTIONS = [
  { label: "Total Price", value: "total" },
  { label: "Per Month (/mo)", value: "monthly" },
  { label: "Per Year (/yr)", value: "yearly" },
];

const FURNISHING_OPTIONS = [
  { label: "Furnished", value: "Furnished" },
  { label: "Semi-Furnished", value: "Semi-Furnished" },
  { label: "Unfurnished", value: "Unfurnished" },
];

const PARKING_OPTIONS = [
  { label: "None", value: "None" },
  { label: "Open Parking", value: "Open Parking" },
  { label: "1 Covered", value: "1 Covered" },
  { label: "2+ Covered", value: "2+ Covered" },
  { label: "Bike & Car", value: "Bike & Car" },
];

const OWNERSHIP_OPTIONS = [
  { label: "Freehold", value: "Freehold" },
  { label: "Leasehold", value: "Leasehold" },
  { label: "Co-operative Society", value: "Co-operative Society" },
  { label: "Power of Attorney", value: "Power of Attorney" },
];

const BALCONY_OPTIONS = [
  { label: "0 (No Balcony)", value: "0" },
  { label: "1 Balcony", value: "1" },
  { label: "2 Balconies", value: "2" },
  { label: "3 Balconies", value: "3" },
  { label: "4 Balconies", value: "4" },
  { label: "5+ Balconies", value: "5" },
];

const PREFERRED_TENANTS_OPTIONS = [
  { label: "Any", value: "Any" },
  { label: "Family", value: "Family" },
  { label: "Bachelors", value: "Bachelors" },
  { label: "Students", value: "Students" },
  { label: "Working Professionals", value: "Working Professionals" },
];

const PG_SHARING_OPTIONS = [
  { label: "Single", value: "Single" },
  { label: "Double", value: "Double" },
  { label: "Triple", value: "Triple" },
  { label: "Dormitory", value: "Dormitory" },
];

const NOTICE_PERIOD_OPTIONS = [
  { label: "No Notice", value: "No Notice" },
  { label: "15 Days", value: "15 Days" },
  { label: "1 Month", value: "1 Month" },
  { label: "2 Months", value: "2 Months" },
];

const AMENITY_OPTIONS = [
  "Lift",
  "24x7 Power Backup",
  "24x7 Security / CCTV",
  "Gym",
  "Swimming Pool",
  "Clubhouse",
  "Garden / Park",
  "Kids Play Area",
  "Gas Pipeline",
  "24x7 Water Supply",
];

interface PropertyTableRowProps {
  property: Property;
  onToggleFlag: (p: Property, field: "isVerified" | "isFeatured" | "isAvailable") => void;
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
          <Image
            src={
              p.images?.[0] ||
              "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400&auto=format&fit=crop&q=80"
            }
            alt={p.title}
            fill
            sizes="64px"
            className="object-cover"
          />
          {p.images && p.images.length > 1 && (
            <span className="absolute bottom-0.5 right-0.5 px-1 py-0.2 rounded bg-black/70 text-white text-[9px] font-bold">
              +{p.images.length - 1}
            </span>
          )}
        </div>
      </td>
      <td className="py-3.5 px-4">
        <div className="font-medium text-slate-800 line-clamp-1">{p.title}</div>
        <div className="text-xs text-slate-500">
          {p.bhk} BHK • {p.areaSqFt} sq.ft • {p.locality}
        </div>
      </td>
      <td className="py-3.5 px-4">
        <div className="font-medium text-slate-800">{p.state}</div>
        <div className="text-xs text-slate-500">{p.city}</div>
      </td>
      <td className="py-3.5 px-4 whitespace-nowrap">
        <span className="text-xs font-medium text-slate-700">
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
      <td className="py-3.5 px-4 font-semibold text-slate-800 whitespace-nowrap">
        {formatPrice(p.price, {
          isRent: p.listingType === "rent" || p.listingType === "pg",
          priceUnit: p.priceUnit,
        })}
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
          <button
            type="button"
            onClick={() => onToggleFlag(p, "isAvailable")}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
              p.isAvailable !== false
                ? "bg-blue-50 text-primary border-blue-200"
                : "bg-red-50 text-red-700 border-red-200"
            }`}
          >
            <span>{p.isAvailable !== false ? "Available" : "Not Available"}</span>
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
  const [pendingImages, setPendingImages] = useState<PendingMediaItem[]>([]);
  const [pendingVideos, setPendingVideos] = useState<PendingMediaItem[]>([]);
  const [validatingVideo, setValidatingVideo] = useState(false);
  const [savingMedia, setSavingMedia] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Property | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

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

  const clearPendingMedia = useCallback(() => {
    setPendingImages((prev) => {
      prev.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      return [];
    });
    setPendingVideos((prev) => {
      prev.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      return [];
    });
  }, []);

  const openCreateModal = () => {
    clearPendingMedia();
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = useCallback(
    (p: Property) => {
      clearPendingMedia();
      setEditingId(p.id);
      setForm({
        title: p.title,
        listingType:
          p.listingType === "rent" ? "rent" : p.listingType === "pg" ? "pg" : "buy",
        propertyType: p.propertyType,
        price: String(p.price),
        priceUnit:
          p.priceUnit === "monthly"
            ? "monthly"
            : p.priceUnit === "yearly"
            ? "yearly"
            : "total",
        bhk: String(p.bhk),
        baths: String(p.baths),
        areaSqFt: String(p.areaSqFt),
        state: p.state,
        city: p.city,
        locality: p.locality,
        fullAddress: p.fullAddress || "",
        pincode: p.pincode || "",
        possessionStatus: p.possessionStatus,
        furnishingStatus: p.furnishingStatus,
        parking: p.parking || "1 Covered",
        balconies: String(p.balconies ?? 1),
        ownershipType: p.ownershipType || "Freehold",
        amenities: Array.isArray(p.amenities) ? p.amenities : [],
        preferredTenants: p.preferredTenants || "Any",
        pgSharingType: p.pgSharingType || "Single",
        foodIncluded: Boolean(p.foodIncluded),
        petFriendly: Boolean(p.petFriendly),
        nonVegAllowed: p.nonVegAllowed !== false,
        noticePeriod: p.noticePeriod || "1 Month",
        postedBy: p.postedBy,
        posterName: p.posterName,
        images: Array.isArray(p.images) ? p.images : [],
        imageUrlInput: "",
        videos: Array.isArray(p.videos) ? p.videos : [],
        isVerified: p.isVerified,
        isFeatured: Boolean(p.isFeatured),
        isAvailable: p.isAvailable !== false,
      });
      setFormError("");
      setModalOpen(true);
    },
    [clearPendingMedia]
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSavingMedia(true);

    try {
      let uploadedImageUrls: string[] = [];
      let uploadedVideoUrls: string[] = [];

      if (pendingImages.length > 0) {
        const imgResults = await Promise.all(
          pendingImages.map((item) => adminService.uploadImage(item.file))
        );
        uploadedImageUrls = imgResults.map((r) => r.url);
        const totalOrig = imgResults.reduce((s, r) => s + (r.originalSize || 0), 0);
        const totalComp = imgResults.reduce((s, r) => s + (r.compressedSize || 0), 0);
        if (totalOrig > 0 && totalComp > 0) {
          console.info(
            `[Media Compression] Images (${imgResults.length}): ${formatBytes(totalOrig)} -> ${formatBytes(totalComp)}`
          );
        }
      }

      if (pendingVideos.length > 0) {
        const vidResults = await Promise.all(
          pendingVideos.map((item) => adminService.uploadVideo(item.file))
        );
        uploadedVideoUrls = vidResults.map((r) => r.url);
        const totalOrig = vidResults.reduce((s, r) => s + (r.originalSize || 0), 0);
        const totalComp = vidResults.reduce((s, r) => s + (r.compressedSize || 0), 0);
        if (totalOrig > 0 && totalComp > 0) {
          console.info(
            `[Media Compression] Videos (${vidResults.length}): ${formatBytes(totalOrig)} -> ${formatBytes(totalComp)}`
          );
        }
      }

      const matchedState = statesList.find((s) => s.name === form.state);
      const payload: Partial<Property> = {
        title: form.title,
        listingType: form.listingType,
        propertyType: form.propertyType || "Apartment / Flat",
        price: Number(form.price) || 0,
        priceUnit: form.priceUnit,
        bhk: Number(form.bhk) || 1,
        baths: Number(form.baths) || 1,
        areaSqFt: Number(form.areaSqFt) || 100,
        state: form.state,
        city: form.city.trim() || matchedState?.hubCity || form.state,
        locality: form.locality,
        fullAddress: form.fullAddress.trim(),
        pincode: form.pincode.trim(),
        possessionStatus: form.possessionStatus,
        furnishingStatus: form.furnishingStatus,
        parking: form.parking,
        balconies: Number(form.balconies) || 0,
        ownershipType: form.ownershipType,
        amenities: form.amenities,
        preferredTenants: form.preferredTenants,
        pgSharingType: form.pgSharingType,
        foodIncluded: form.foodIncluded,
        petFriendly: form.petFriendly,
        nonVegAllowed: form.nonVegAllowed,
        noticePeriod: form.noticePeriod,
        postedBy: form.postedBy,
        posterName: form.posterName,
        images: [...form.images, ...uploadedImageUrls],
        videos: [...form.videos, ...uploadedVideoUrls],
        isVerified: form.isVerified,
        isFeatured: form.isFeatured,
        isAvailable: form.isAvailable,
      };

      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, payload });
        toast.success("Property updated", form.title);
      } else {
        await createMutation.mutateAsync(payload);
        toast.success("Property added", form.title);
      }
      clearPendingMedia();
      setModalOpen(false);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ||
        (err instanceof Error ? err.message : "Failed to save property");
      console.error("[Property Save Error]", msg);
      setFormError(msg);
      toast.error("Failed to save property", msg);
    } finally {
      setSavingMedia(false);
    }
  };

  const handleToggleFlag = useCallback(
    async (p: Property, field: "isVerified" | "isFeatured" | "isAvailable") => {
      const currentValue = field === "isAvailable" ? p.isAvailable !== false : Boolean(p[field]);
      const nextValue = !currentValue;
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
        } else if (field === "isFeatured") {
          toast.success(
            nextValue ? "Added to Featured on Home" : "Removed from Featured",
            p.title
          );
        } else {
          toast.success(
            nextValue ? "Marked as Available" : "Marked as Not Available",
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

  const handleRemovePendingImageAt = (idx: number) => {
    setPendingImages((prev) => {
      const target = prev[idx];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
    toast.info("Image removed");
  };

  const handleClearAllImages = () => {
    setForm((prev) => ({ ...prev, images: [] }));
    setPendingImages((prev) => {
      prev.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      return [];
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    toast.info("All images removed");
  };

  const handleAddImageUrl = () => {
    const trimmed = form.imageUrlInput.trim();
    if (!trimmed) return;
    if (form.images.length + pendingImages.length >= MAX_IMAGES_COUNT) {
      const msg = `Maximum ${MAX_IMAGES_COUNT} images allowed per property`;
      console.error(`[Image Limit Exceeded] ${msg}`);
      toast.error("Image limit reached", msg);
      return;
    }
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, trimmed],
      imageUrlInput: "",
    }));
    toast.success("Image URL added");
  };

  const queueImageFiles = (imageFiles: File[]) => {
    const remainingSlots = MAX_IMAGES_COUNT - (form.images.length + pendingImages.length);
    if (remainingSlots <= 0 || imageFiles.length > remainingSlots) {
      const msg = `Maximum ${MAX_IMAGES_COUNT} images allowed per property (${Math.max(0, remainingSlots)} slots remaining)`;
      console.error(`[Image Limit Exceeded] ${msg}`);
      setFormError(msg);
      toast.error("Image limit exceeded", msg);
      return;
    }

    const oversized = imageFiles.find((f) => f.size > MAX_IMAGE_BYTES);
    if (oversized) {
      const msg = `"${oversized.name}" (${formatBytes(oversized.size)}) exceeds the 10 MB per-image size limit`;
      console.error(`[Image Size Limit Exceeded] ${msg}`);
      setFormError(msg);
      toast.error("Image too large", msg);
      return;
    }

    const items: PendingMediaItem[] = imageFiles.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setPendingImages((prev) => [...prev, ...items]);
    setFormError("");
    toast.success(
      `${items.length} ${items.length === 1 ? "image" : "images"} ready to upload on save`
    );
  };

  const queueVideoFiles = async (files: File[]) => {
    const remainingSlots = MAX_VIDEOS_COUNT - (form.videos.length + pendingVideos.length);
    if (remainingSlots <= 0 || files.length > remainingSlots) {
      const msg = `Maximum ${MAX_VIDEOS_COUNT} videos allowed per property (${Math.max(0, remainingSlots)} slots remaining)`;
      console.error(`[Video Limit Exceeded] ${msg}`);
      setFormError(msg);
      toast.error("Video limit exceeded", msg);
      return;
    }

    const oversized = files.find((f) => f.size > MAX_VIDEO_BYTES);
    if (oversized) {
      const msg = `"${oversized.name}" (${formatBytes(oversized.size)}) exceeds the maximum allowed video size limit of 200 MB`;
      console.error(`[Video Size Limit Exceeded] ${msg}`);
      setFormError(msg);
      toast.error("Video too large", msg);
      return;
    }

    setValidatingVideo(true);
    setFormError("");

    try {
      for (const file of files) {
        const duration = await readVideoDuration(file);
        if (duration > MAX_VIDEO_SECONDS) {
          const msg = `"${file.name}" (${duration.toFixed(1)}s) exceeds the maximum allowed ${MAX_VIDEO_SECONDS}s video duration limit`;
          console.error(`[Video Duration Limit Exceeded] ${msg}`);
          setFormError(msg);
          toast.error("Video too long", msg);
          return;
        }
      }

      const items: PendingMediaItem[] = files.map((file) => ({
        file,
        previewUrl: URL.createObjectURL(file),
      }));
      setPendingVideos((prev) => [...prev, ...items]);
      toast.success(
        `${items.length} ${items.length === 1 ? "video" : "videos"} ready to compress & upload on save`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not validate video file";
      console.error(`[Video Validation Error] ${msg}`);
      setFormError(msg);
      toast.error("Invalid video", msg);
    } finally {
      setValidatingVideo(false);
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const invalidFile = files.find((f) => !f.type.startsWith("image/"));
    if (invalidFile) {
      const msg = `"${invalidFile.name}" is not a valid image file. Please select images only (use Select Video for videos).`;
      console.error(`[Invalid Image File] ${msg}`);
      setFormError(msg);
      toast.error("Invalid file type", msg);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    queueImageFiles(files);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleVideoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const invalidFile = files.find(
      (f) => !f.type.startsWith("video/") && !/\.(mp4|webm|mov|avi|mkv)$/i.test(f.name)
    );
    if (invalidFile) {
      const msg = `"${invalidFile.name}" is not a valid video file. Please select video files only.`;
      console.error(`[Invalid Video File] ${msg}`);
      setFormError(msg);
      toast.error("Invalid file type", msg);
      if (videoInputRef.current) videoInputRef.current.value = "";
      return;
    }

    await queueVideoFiles(files);
    if (videoInputRef.current) {
      videoInputRef.current.value = "";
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
            <span className="text-xs font-medium text-slate-500">Total Listings</span>
            <p className="text-2xl font-heading font-bold text-slate-800 mt-1">{stats.total}</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
            <span className="text-xs font-medium text-slate-500">For Sale</span>
            <p className="text-2xl font-heading font-bold text-primary mt-1">{stats.buy}</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
            <span className="text-xs font-medium text-slate-500">For Rent</span>
            <p className="text-2xl font-heading font-bold text-emerald-600 mt-1">{stats.rent}</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
            <span className="text-xs font-medium text-slate-500">Featured</span>
            <p className="text-2xl font-heading font-bold text-amber-600 mt-1">{stats.featured}</p>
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
      <Dialog
        open={modalOpen}
        onOpenChange={(open) => {
          if (!open) clearPendingMedia();
          setModalOpen(open);
        }}
      >
        <DialogContent className="sm:max-w-[660px]">
          <DialogHeader className="border-b border-slate-100 pb-3">
            <DialogTitle className="text-lg font-heading font-bold text-slate-800">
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
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder={form.priceUnit === "total" ? "15000000" : "25000"}
                    className="h-10 flex-1 min-w-0"
                  />
                  <div className="w-36 shrink-0">
                    <CustomSelect
                      options={PRICE_UNIT_OPTIONS}
                      value={form.priceUnit}
                      onChange={(val) =>
                        setForm({
                          ...form,
                          priceUnit: val as "total" | "monthly" | "yearly",
                        })
                      }
                      placeholder="Billing"
                      className="h-10 text-xs"
                    />
                  </div>
                </div>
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
                  onChange={(val) => {
                    const nextState = String(val);
                    const matched = statesList.find((s) => s.name === nextState);
                    setForm((prev) => ({
                      ...prev,
                      state: nextState,
                      city: prev.city || matched?.hubCity || "",
                    }));
                  }}
                  placeholder="Select State"
                  className="h-10 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">City</label>
                <Input
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="e.g. Mumbai, Bengaluru"
                  className="h-10"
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
                <label className="text-xs font-semibold text-slate-700">Pincode</label>
                <Input
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  placeholder="e.g. 400050"
                  className="h-10"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700">
                  Full Property Address
                </label>
                <Input
                  value={form.fullAddress}
                  onChange={(e) => setForm({ ...form, fullAddress: e.target.value })}
                  placeholder="House/Flat No., Building/Society Name, Street, Landmark"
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

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Furnishing Status</label>
                <CustomSelect
                  options={FURNISHING_OPTIONS}
                  value={form.furnishingStatus}
                  onChange={(val) => setForm({ ...form, furnishingStatus: String(val) })}
                  placeholder="Select Furnishing"
                  className="h-10 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Parking Space</label>
                <CustomSelect
                  options={PARKING_OPTIONS}
                  value={form.parking}
                  onChange={(val) => setForm({ ...form, parking: String(val) })}
                  placeholder="Select Parking"
                  className="h-10 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Balconies</label>
                <CustomSelect
                  options={BALCONY_OPTIONS}
                  value={form.balconies}
                  onChange={(val) => setForm({ ...form, balconies: String(val) })}
                  placeholder="Select Balconies"
                  className="h-10 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Ownership Type</label>
                <CustomSelect
                  options={OWNERSHIP_OPTIONS}
                  value={form.ownershipType}
                  onChange={(val) => setForm({ ...form, ownershipType: String(val) })}
                  placeholder="Select Ownership"
                  className="h-10 text-xs"
                />
              </div>
            </div>

            {/* Amenities Multi-select */}
            <div className="space-y-2 pt-1">
              <label className="text-xs font-semibold text-slate-700">
                Amenities ({form.amenities.length} selected)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {AMENITY_OPTIONS.map((amenity) => {
                  const selected = form.amenities.includes(amenity);
                  return (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          amenities: selected
                            ? prev.amenities.filter((a) => a !== amenity)
                            : [...prev.amenities, amenity],
                        }))
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        selected
                          ? "bg-primary text-white border-primary"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {amenity}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rent & PG Preferences */}
            {(form.listingType === "rent" || form.listingType === "pg") && (
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block">
                  {form.listingType === "pg" ? "PG & Co-living Options" : "Rental Preferences"}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">Preferred Tenants</label>
                    <CustomSelect
                      options={PREFERRED_TENANTS_OPTIONS}
                      value={form.preferredTenants}
                      onChange={(val) => setForm({ ...form, preferredTenants: String(val) })}
                      placeholder="Select Tenants"
                      className="h-10 text-xs bg-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">Notice Period</label>
                    <CustomSelect
                      options={NOTICE_PERIOD_OPTIONS}
                      value={form.noticePeriod}
                      onChange={(val) => setForm({ ...form, noticePeriod: String(val) })}
                      placeholder="Select Notice Period"
                      className="h-10 text-xs bg-white"
                    />
                  </div>
                  {form.listingType === "pg" && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700">PG Sharing Type</label>
                      <CustomSelect
                        options={PG_SHARING_OPTIONS}
                        value={form.pgSharingType}
                        onChange={(val) => setForm({ ...form, pgSharingType: String(val) })}
                        placeholder="Select Sharing"
                        className="h-10 text-xs bg-white"
                      />
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {form.listingType === "pg" && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, foodIncluded: !form.foodIncluded })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        form.foodIncluded
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-white text-slate-700 border-slate-200"
                      }`}
                    >
                      Food Included: {form.foodIncluded ? "Yes" : "No"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, petFriendly: !form.petFriendly })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      form.petFriendly
                        ? "bg-primary text-white border-primary"
                        : "bg-white text-slate-700 border-slate-200"
                    }`}
                  >
                    Pet Friendly: {form.petFriendly ? "Yes" : "No"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, nonVegAllowed: !form.nonVegAllowed })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      form.nonVegAllowed
                        ? "bg-primary text-white border-primary"
                        : "bg-white text-slate-700 border-slate-200"
                    }`}
                  >
                    Non-Veg Allowed: {form.nonVegAllowed ? "Yes" : "No"}
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2.5 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-slate-700">
                  Property Images ({form.images.length + pendingImages.length}/{MAX_IMAGES_COUNT}, max 10 MB each)
                </label>
                <div className="flex items-center gap-2">
                  {(form.images.length > 0 || pendingImages.length > 0) && !savingMedia && (
                    <button
                      type="button"
                      onClick={handleClearAllImages}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-600 transition-colors"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Clear All</span>
                    </button>
                  )}
                  <label
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-800 transition-colors ${
                      savingMedia
                        ? "opacity-60 cursor-not-allowed"
                        : "hover:bg-slate-200 cursor-pointer"
                    }`}
                  >
                    <Upload className="h-3.5 w-3.5 text-primary" />
                    <span>Select from Computer</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageFileChange}
                      disabled={savingMedia}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {(form.images.length > 0 || pendingImages.length > 0) && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {form.images.map((imgUrl, idx) => (
                    <div
                      key={`${imgUrl}-${idx}`}
                      className="relative h-24 rounded-xl overflow-hidden border border-slate-200 bg-slate-100"
                    >
                      <Image
                        src={imgUrl}
                        alt={`Property image ${idx + 1}`}
                        fill
                        sizes="(max-width: 640px) 50vw, 200px"
                        className="object-cover"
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
                  {pendingImages.map((item, idx) => (
                    <div
                      key={item.previewUrl}
                      className="relative h-24 rounded-xl overflow-hidden border border-amber-300 bg-slate-100"
                    >
                      <Image
                        src={item.previewUrl}
                        alt={item.file.name}
                        fill
                        sizes="(max-width: 640px) 50vw, 200px"
                        className="object-cover"
                      />
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-amber-500 text-white text-[9px] font-bold uppercase">
                        Ready
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemovePendingImageAt(idx)}
                        aria-label={`Remove ${item.file.name}`}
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

            {/* Property Videos */}
            <div className="space-y-2.5 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-slate-700">
                  Property Videos ({form.videos.length + pendingVideos.length}/{MAX_VIDEOS_COUNT}, max 30s &amp; 200 MB each)
                </label>
                <div className="flex items-center gap-2">
                  {(form.videos.length > 0 || pendingVideos.length > 0) && !savingMedia && (
                    <button
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({ ...prev, videos: [] }));
                        setPendingVideos((prev) => {
                          prev.forEach((item) => URL.revokeObjectURL(item.previewUrl));
                          return [];
                        });
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-600 transition-colors"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Clear Videos</span>
                    </button>
                  )}
                  <label
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-800 transition-colors ${
                      validatingVideo || savingMedia
                        ? "opacity-60 cursor-not-allowed"
                        : "hover:bg-slate-200 cursor-pointer"
                    }`}
                  >
                    {validatingVideo ? (
                      <Loader2 className="h-3.5 w-3.5 text-primary animate-spin" />
                    ) : (
                      <Video className="h-3.5 w-3.5 text-primary" />
                    )}
                    <span>{validatingVideo ? "Checking Video..." : "Select Video"}</span>
                    <input
                      ref={videoInputRef}
                      type="file"
                      accept="video/*"
                      multiple
                      onChange={handleVideoFileChange}
                      disabled={validatingVideo || savingMedia}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {(form.videos.length > 0 || pendingVideos.length > 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {form.videos.map((vidUrl, idx) => (
                    <div
                      key={`${vidUrl}-${idx}`}
                      className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-950"
                    >
                      <video
                        src={vidUrl}
                        controls
                        className="w-full max-h-44 object-contain"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            videos: prev.videos.filter((_, i) => i !== idx),
                          }))
                        }
                        aria-label={`Remove video ${idx + 1}`}
                        className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-black/65 hover:bg-black/80 text-white flex items-center justify-center transition-colors"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  {pendingVideos.map((item, idx) => (
                    <div
                      key={item.previewUrl}
                      className="relative rounded-xl overflow-hidden border border-amber-300 bg-slate-950"
                    >
                      <video
                        src={item.previewUrl}
                        controls
                        className="w-full max-h-44 object-contain"
                      />
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-amber-500 text-white text-[9px] font-bold uppercase">
                        Ready ({formatBytes(item.file.size)})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setPendingVideos((prev) => {
                            const target = prev[idx];
                            if (target) URL.revokeObjectURL(target.previewUrl);
                            return prev.filter((_, i) => i !== idx);
                          })
                        }
                        aria-label={`Remove ${item.file.name}`}
                        className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-black/65 hover:bg-black/80 text-white flex items-center justify-center transition-colors"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Status Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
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

              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
                <div>
                  <span className="text-xs font-bold text-slate-900 block">
                    Available Property
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Show as available
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={form.isAvailable}
                  onClick={() => setForm({ ...form, isAvailable: !form.isAvailable })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none ${
                    form.isAvailable ? "bg-primary" : "bg-red-400"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      form.isAvailable ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                disabled={savingMedia}
                onClick={() => {
                  clearPendingMedia();
                  setModalOpen(false);
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={savingMedia || createMutation.isPending || updateMutation.isPending}
                className="bg-primary hover:bg-primary-hover text-white font-bold gap-2"
              >
                {(savingMedia || createMutation.isPending || updateMutation.isPending) && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                <span>
                  {savingMedia
                    ? "Compressing & Uploading Media..."
                    : createMutation.isPending || updateMutation.isPending
                    ? "Saving..."
                    : editingId
                    ? "Update Property"
                    : "Create Property"}
                </span>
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
            <DialogTitle className="text-lg font-heading font-bold text-slate-800">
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
