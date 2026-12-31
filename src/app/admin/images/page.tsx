"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { AdminButton } from "@/components/admin/AdminButton";
import { useAdminUi } from "@/components/admin/AdminUi";
import { WorkGalleryPreview } from "@/components/admin/WorkGalleryPreview";
import {
  GALLERY_FOLDERS,
  GALLERY_FOLDER_LABELS,
  heroScreenForImage,
  type GalleryFolder,
} from "@/lib/gallery-folders";
import type { DisplayAspect } from "@/lib/gallery";

type HeroTarget = "desktop" | "mobile" | "both";

type GalleryImage = {
  _id: string;
  secureUrl: string;
  folder: string;
  alt: string;
  selected: boolean;
  sortOrder: number;
  displayAspect?: DisplayAspect;
  heroTarget?: HeroTarget;
  width?: number;
  height?: number;
};

const folders = GALLERY_FOLDERS;

const HERO_TARGET_OPTIONS: { value: "desktop" | "mobile"; label: string }[] = [
  { value: "desktop", label: "Desktop" },
  { value: "mobile", label: "Mobile" },
];

const HERO_SIZES = {
  desktop: { width: 1920, height: 1080, label: "1920 × 1080 px", ratio: "16:9" },
  mobile: { width: 1080, height: 1440, label: "1080 × 1440 px", ratio: "3:4" },
} as const;

type ImageSize = { width: number; height: number };

function formatSize(size?: ImageSize | null) {
  if (!size) return "";
  return `${size.width} × ${size.height} px`;
}

function readImageSize(file: File): Promise<ImageSize> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new window.Image();
    image.onload = () => {
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
      URL.revokeObjectURL(url);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Unable to read image size."));
    };
    image.src = url;
  });
}

function HeroSizeGuide({
  active,
  fileSize,
}: {
  active?: "desktop" | "mobile";
  fileSize?: ImageSize | null;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm text-charcoal-muted">
        Upload a separate photo for each screen.
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {(["desktop", "mobile"] as const).map((screen) => {
          const size = HERO_SIZES[screen];
          const isActive = active === screen;
          return (
            <div
              key={screen}
              className={`rounded-lg border px-3 py-2.5 ${
                isActive
                  ? "border-charcoal/30 bg-cream"
                  : "border-charcoal/10 bg-cream/70"
              }`}
            >
              <p className="text-xs uppercase tracking-[0.14em] text-charcoal-muted">
                {screen}
              </p>
              <p className="mt-1 text-sm font-medium text-charcoal">
                {size.label}
              </p>
              <p className="text-xs text-charcoal-muted">{size.ratio}</p>
            </div>
          );
        })}
      </div>
      {fileSize ? (
        <p className="text-xs leading-relaxed text-charcoal-muted">
          Selected file is {formatSize(fileSize)}.
          {active
            ? ` Use ${HERO_SIZES[active].label} for ${active}.`
            : ""}
        </p>
      ) : null}
    </div>
  );
}

function sortImages(items: GalleryImage[]) {
  return [...items].sort(
    (a, b) =>
      a.folder.localeCompare(b.folder) ||
      a.sortOrder - b.sortOrder ||
      a._id.localeCompare(b._id),
  );
}

function folderImages(items: GalleryImage[], folder: string) {
  return sortImages(items.filter((item) => item.folder === folder));
}

export default function AdminImagesPage() {
  const { confirm, toast } = useAdminUi();
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [folder, setFolder] = useState<GalleryFolder | "">("");
  const [file, setFile] = useState<File | null>(null);
  const [fileSize, setFileSize] = useState<ImageSize | null>(null);
  const [mobileFile, setMobileFile] = useState<File | null>(null);
  const [mobileFileSize, setMobileFileSize] = useState<ImageSize | null>(null);
  const [uploadFolder, setUploadFolder] = useState<GalleryFolder>("work");
  const [alt, setAlt] = useState("");
  const [uploadHeroTarget, setUploadHeroTarget] = useState<HeroTarget>("desktop");
  const [replaceSize, setReplaceSize] = useState<ImageSize | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAlt, setEditAlt] = useState("");
  const [replaceFile, setReplaceFile] = useState<File | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);
  const loadRequestId = useRef(0);
  const [previewVersion, setPreviewVersion] = useState(0);
  const refreshPreview = () => setPreviewVersion((current) => current + 1);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mobileFileInputRef = useRef<HTMLInputElement>(null);

  const fieldClass =
    "mt-1 h-11 w-full rounded-lg border border-charcoal/15 bg-cream px-3 text-sm text-charcoal outline-none focus:border-charcoal/35";

  const load = useCallback(async () => {
    const requestId = ++loadRequestId.current;
    const query = folder ? `?folder=${folder}` : "";

    try {
      const res = await fetch(`/api/admin/images${query}`);
      if (requestId !== loadRequestId.current) return;
      if (!res.ok) {
        toast("Unable to load images.", "error");
        return;
      }
      const data = await res.json();
      if (requestId !== loadRequestId.current) return;
      setImages(sortImages(data.images ?? []));
    } finally {
      if (requestId === loadRequestId.current) {
        setLoading(false);
      }
    }
  }, [folder, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  async function uploadPhoto(nextFile: File, heroTarget: HeroTarget) {
    const body = new FormData();
    body.append("file", nextFile);
    body.append("folder", uploadFolder);
    body.append("alt", alt);
    body.append("selected", "true");
    body.append("displayAspect", "auto");
    body.append("heroTarget", heroTarget);

    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body,
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Upload failed.");
    }
  }

  async function onUpload(event: FormEvent) {
    event.preventDefault();
    const hasDesktopFile = Boolean(file);
    const hasMobileFile = uploadFolder === "hero" && Boolean(mobileFile);
    if (!hasDesktopFile && !hasMobileFile) {
      toast(
        uploadFolder === "hero"
          ? "Choose a desktop or mobile hero photo to upload."
          : "Choose a photo to upload.",
        "error",
      );
      return;
    }

    setUploading(true);

    try {
      if (file) {
        await uploadPhoto(
          file,
          uploadFolder === "hero" ? "desktop" : uploadHeroTarget,
        );
      }
      if (uploadFolder === "hero" && mobileFile) {
        await uploadPhoto(mobileFile, "mobile");
      }

      setFile(null);
      setFileSize(null);
      setMobileFile(null);
      setMobileFileSize(null);
      setAlt("");
      setUploadHeroTarget("desktop");
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (mobileFileInputRef.current) mobileFileInputRef.current.value = "";
      toast(
        file && mobileFile
          ? "Desktop and mobile hero photos uploaded."
          : "Photo uploaded and shown on the site.",
        "success",
      );
      refreshPreview();
      setLoading(true);
      setFolder(uploadFolder);
      if (folder === uploadFolder) {
        await load();
      }
    } catch (error) {
      toast(error instanceof Error ? error.message : "Upload failed.", "error");
    } finally {
      setUploading(false);
    }
  }

  async function toggleSelected(image: GalleryImage) {
    const nextSelected = !image.selected;
    setImages((current) =>
      current.map((item) =>
        item._id === image._id ? { ...item, selected: nextSelected } : item,
      ),
    );

    const res = await fetch("/api/admin/images", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: image._id, selected: nextSelected }),
    });
    if (!res.ok) {
      setImages((current) =>
        current.map((item) =>
          item._id === image._id ? { ...item, selected: image.selected } : item,
        ),
      );
      toast("Unable to update image.", "error");
      return;
    }
    toast(
      nextSelected ? "Photo is now on the site." : "Photo is hidden from the site.",
      "success",
    );
    refreshPreview();
    if (image.folder === "about") {
      await load();
    }
  }

  async function setHeroTarget(
    image: GalleryImage,
    heroTarget: "desktop" | "mobile",
  ) {
    if (image.heroTarget === heroTarget) return;

    setImages((current) =>
      current.map((item) =>
        item._id === image._id ? { ...item, heroTarget } : item,
      ),
    );

    const res = await fetch("/api/admin/images", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: image._id, heroTarget }),
    });
    if (!res.ok) {
      setImages((current) =>
        current.map((item) =>
          item._id === image._id
            ? { ...item, heroTarget: image.heroTarget ?? "both" }
            : item,
        ),
      );
      toast("Unable to update hero screen.", "error");
    }
  }

  function startEdit(image: GalleryImage) {
    setEditingId(image._id);
    setEditAlt(image.alt || "");
    setReplaceFile(null);
    setReplaceSize(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditAlt("");
    setReplaceFile(null);
    setReplaceSize(null);
  }

  async function onUploadFileChange(nextFile: File | null) {
    setFile(nextFile);
    setFileSize(null);
    if (!nextFile) return;

    try {
      const size = await readImageSize(nextFile);
      setFileSize(size);
      if (uploadFolder === "hero") {
        setUploadHeroTarget("desktop");
      }
    } catch {
      setFileSize(null);
    }
  }

  async function onMobileFileChange(nextFile: File | null) {
    setMobileFile(nextFile);
    setMobileFileSize(null);
    if (!nextFile) return;

    try {
      setMobileFileSize(await readImageSize(nextFile));
    } catch {
      setMobileFileSize(null);
    }
  }

  async function onReplaceFileChange(nextFile: File | null) {
    setReplaceFile(nextFile);
    setReplaceSize(null);
    if (!nextFile) return;

    try {
      setReplaceSize(await readImageSize(nextFile));
    } catch {
      setReplaceSize(null);
    }
  }

  async function saveEdit(image: GalleryImage) {
    setSavingEdit(true);
    try {
      const nextAlt = editAlt.trim();
      if (nextAlt !== (image.alt || "")) {
        const res = await fetch("/api/admin/images", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: image._id, alt: nextAlt }),
        });
        if (!res.ok) {
          toast("Unable to update image details.", "error");
          return;
        }
      }

      if (replaceFile) {
        const body = new FormData();
        body.append("id", image._id);
        body.append("file", replaceFile);
        const res = await fetch("/api/admin/images/replace", {
          method: "POST",
          body,
        });
        const data = await res.json();
        if (!res.ok) {
          toast(data.error || "Unable to replace image.", "error");
          return;
        }
      }

      toast("Photo updated.", "success");
      cancelEdit();
      await load();
    } finally {
      refreshPreview();
      setSavingEdit(false);
    }
  }

  async function persistOrder(ordered: GalleryImage[]) {
    setReordering(true);
    const nextOrder = new Map(ordered.map((item, index) => [item._id, index + 1]));

    setImages((current) =>
      sortImages(
        current.map((item) =>
          nextOrder.has(item._id)
            ? { ...item, sortOrder: nextOrder.get(item._id) ?? item.sortOrder }
            : item,
        ),
      ),
    );

    try {
      const results = await Promise.all(
        ordered.map((item, order) =>
          fetch("/api/admin/images", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: item._id, sortOrder: order + 1 }),
          }),
        ),
      );

      if (results.some((res) => !res.ok)) {
        toast("Unable to reorder photos.", "error");
        await load();
        return;
      }

      toast("Photo order updated.", "success");
      refreshPreview();
    } finally {
      setReordering(false);
    }
  }

  async function moveImage(image: GalleryImage, direction: -1 | 1) {
    if (reordering) return;
    const siblings = folderImages(images, image.folder);
    const index = siblings.findIndex((item) => item._id === image._id);
    const swapIndex = index + direction;
    if (index < 0 || swapIndex < 0 || swapIndex >= siblings.length) return;

    const reordered = [...siblings];
    [reordered[index], reordered[swapIndex]] = [
      reordered[swapIndex],
      reordered[index],
    ];
    await persistOrder(reordered);
  }

  async function dropOnImage(target: GalleryImage) {
    if (!dragId || dragId === target._id || reordering) {
      setDragId(null);
      return;
    }

    const source = images.find((item) => item._id === dragId);
    setDragId(null);
    if (!source || source.folder !== target.folder) return;

    const siblings = folderImages(images, source.folder);
    const fromIndex = siblings.findIndex((item) => item._id === source._id);
    const toIndex = siblings.findIndex((item) => item._id === target._id);
    if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;

    const reordered = [...siblings];
    const [moved] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, moved);
    await persistOrder(reordered);
  }

  async function remove(id: string) {
    const ok = await confirm({
      title: "Delete this photo?",
      description:
        "It will be removed from Cloudinary and the admin library. This cannot be undone.",
      confirmLabel: "Delete photo",
      tone: "danger",
    });
    if (!ok) return;

    const res = await fetch(`/api/admin/images?id=${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast("Unable to delete image.", "error");
      return;
    }
    toast("Photo deleted.", "success");
    refreshPreview();
    await load();
  }

  const visibleFolders = folder
    ? [folder]
    : folders.filter((item) => images.some((image) => image.folder === item));

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-4xl text-charcoal">Images</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-charcoal-muted md:text-base">
          Upload a photo, choose its folder, and it appears on the site. Use
          the About folder for the studio photo on the About page. Use
          Show on site to hide a photo, and the arrows or drag to change the
          order. Performance films go in{" "}
          <Link
            href="../videos"
            className="font-medium text-button underline-offset-4 hover:underline"
          >
            Videography
          </Link>
          .
        </p>
      </header>

      <form
        onSubmit={onUpload}
        className="space-y-5 rounded-xl border border-charcoal/10 bg-cream-soft/80 p-5 md:p-6"
      >
        <h2 className="font-display text-2xl text-charcoal">Upload photo</h2>

        <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
          <label className="block text-sm">
            <span className="text-charcoal-muted">Folder</span>
            <select
              value={uploadFolder}
              onChange={(e) => {
                const nextFolder = e.target.value as GalleryFolder;
                setUploadFolder(nextFolder);
                if (nextFolder === "hero") {
                  setUploadHeroTarget("desktop");
                } else {
                  setMobileFile(null);
                  setMobileFileSize(null);
                  if (mobileFileInputRef.current) {
                    mobileFileInputRef.current.value = "";
                  }
                }
              }}
              className={fieldClass}
            >
              {folders.map((item) => (
                <option key={item} value={item}>
                  {GALLERY_FOLDER_LABELS[item]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="text-charcoal-muted">Caption</span>
            <input
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder="Optional description"
              className={fieldClass}
            />
          </label>
        </div>

        <label className="block text-sm">
          <span className="text-charcoal-muted">
            {uploadFolder === "hero" ? "Desktop hero photo" : "Photo"}
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) =>
              void onUploadFileChange(e.target.files?.[0] ?? null)
            }
            className="mt-1 block w-full rounded-lg border border-charcoal/15 bg-cream px-3 py-2.5 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-charcoal file:px-3 file:py-1.5 file:text-xs file:font-medium file:uppercase file:tracking-[0.12em] file:text-cream"
          />
          {fileSize && uploadFolder !== "hero" ? (
            <span className="mt-1 block text-xs text-charcoal-muted">
              Selected file is {formatSize(fileSize)}.
            </span>
          ) : null}
          {uploadFolder === "about" ? (
            <span className="mt-1 block text-xs text-charcoal-muted">
              The selected About photo replaces the studio image on the About
              page. If none is selected, the site uses the default photo in
              about data.
            </span>
          ) : null}
        </label>

        {uploadFolder === "hero" ? (
          <div className="space-y-4">
            <HeroSizeGuide
              active={file ? "desktop" : mobileFile ? "mobile" : undefined}
              fileSize={fileSize}
            />
            <label className="block text-sm">
              <span className="text-charcoal-muted">Mobile hero photo</span>
              <input
                ref={mobileFileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) =>
                  void onMobileFileChange(e.target.files?.[0] ?? null)
                }
                className="mt-1 block w-full rounded-lg border border-charcoal/15 bg-cream px-3 py-2.5 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-charcoal file:px-3 file:py-1.5 file:text-xs file:font-medium file:uppercase file:tracking-[0.12em] file:text-cream"
              />
              <span className="mt-1 block text-xs leading-relaxed text-charcoal-muted">
                Shown only on screens under 768px. Recommended{" "}
                {HERO_SIZES.mobile.label} ({HERO_SIZES.mobile.ratio}).
                {mobileFileSize
                  ? ` Selected file is ${formatSize(mobileFileSize)}.`
                  : ""}
              </span>
            </label>
          </div>
        ) : null}

        <AdminButton type="submit" disabled={uploading} className="sm:w-auto w-full">
          {uploading ? "Uploading…" : "Upload photo"}
        </AdminButton>
      </form>

      <div className="flex flex-wrap gap-2">
        <AdminButton
          size="sm"
          variant={!folder ? "filterActive" : "filter"}
          onClick={() => {
            if (!folder) return;
            setLoading(true);
            setFolder("");
          }}
        >
          All
        </AdminButton>
        {folders.map((item) => (
          <AdminButton
            key={item}
            size="sm"
            variant={folder === item ? "filterActive" : "filter"}
            onClick={() => {
              if (folder === item) return;
              setLoading(true);
              setFolder(item);
            }}
          >
            {GALLERY_FOLDER_LABELS[item]}
          </AdminButton>
        ))}
      </div>

      {!folder || folder === "work" ? (
        <WorkGalleryPreview
          version={previewVersion}
          onSaved={() => {
            refreshPreview();
            void load();
          }}
        />
      ) : null}

      {loading ? (
        <p className="text-charcoal-muted">Loading photos…</p>
      ) : images.length === 0 ? (
        <p className="text-charcoal-muted">
          No photos in this folder yet. Upload one above.
        </p>
      ) : (
        <div className="space-y-10">
          {visibleFolders.map((groupFolder) => {
            const group = folderImages(images, groupFolder);
            if (group.length === 0) return null;

            return (
              <section key={groupFolder} className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <h2 className="font-display text-2xl text-charcoal">
                    {GALLERY_FOLDER_LABELS[groupFolder]}
                  </h2>
                  <p className="text-sm text-charcoal-muted">
                    {group.length} photo{group.length === 1 ? "" : "s"} · first
                    photo shows first on the site
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {group.map((image, index) => {
                    const isEditing = editingId === image._id;
                    const isDragging = dragId === image._id;

                    return (
                      <article
                        key={image._id}
                        draggable={!isEditing && !reordering}
                        onDragStart={() => setDragId(image._id)}
                        onDragEnd={() => setDragId(null)}
                        onDragOver={(event) => {
                          if (dragId && dragId !== image._id) {
                            event.preventDefault();
                          }
                        }}
                        onDrop={(event) => {
                          event.preventDefault();
                          void dropOnImage(image);
                        }}
                        className={`overflow-hidden rounded-xl border bg-cream-soft/80 ${
                          isDragging
                            ? "border-charcoal/40 opacity-60"
                            : "border-charcoal/10"
                        }`}
                      >
                        <div className="relative aspect-[4/5] bg-charcoal/5">
                          <Image
                            src={image.secureUrl}
                            alt={image.alt || "Gallery image"}
                            fill
                            unoptimized
                            className="object-cover"
                            sizes="(max-width: 768px) 100vw, 33vw"
                          />
                          <span className="absolute left-3 top-3 rounded-md bg-charcoal px-2 py-1 text-xs font-medium text-cream">
                            {index + 1}
                            {image.folder === "hero"
                              ? ` · ${heroScreenForImage(image) === "mobile" ? "Mobile" : "Desktop"}`
                              : ""}
                          </span>
                          <span
                            className={`absolute right-3 top-3 rounded-md px-2 py-1 text-xs leading-none ${
                              image.selected
                                ? "bg-cream text-charcoal"
                                : "bg-charcoal/70 text-cream"
                            }`}
                          >
                            {image.selected ? "On site" : "Hidden"}
                          </span>
                        </div>

                        <div className="space-y-3 p-4">
                          {isEditing ? (
                            <label className="block text-sm">
                              <span className="text-charcoal-muted">Caption</span>
                              <input
                                value={editAlt}
                                onChange={(e) => setEditAlt(e.target.value)}
                                className={fieldClass}
                              />
                            </label>
                          ) : (
                            <p className="truncate font-medium text-charcoal">
                              {image.alt || "Untitled"}
                            </p>
                          )}

                          <label className="flex items-center justify-between gap-3 text-sm text-charcoal">
                            <span>Show on site</span>
                            <input
                              type="checkbox"
                              checked={image.selected}
                              onChange={() => void toggleSelected(image)}
                              className="size-4 accent-button"
                            />
                          </label>

                          {image.folder === "hero" ? (
                            <label className="block text-sm">
                              <span className="text-charcoal-muted">
                                Hero screen
                              </span>
                              <select
                                value={heroScreenForImage(image)}
                                onChange={(e) =>
                                  void setHeroTarget(
                                    image,
                                    e.target.value as "desktop" | "mobile",
                                  )
                                }
                                className={fieldClass}
                              >
                                {HERO_TARGET_OPTIONS.map((option) => (
                                  <option key={option.value} value={option.value}>
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                              <span className="mt-1 block text-xs leading-relaxed text-charcoal-muted">
                                Upload at{" "}
                                {HERO_SIZES[heroScreenForImage(image)].label} (
                                {HERO_SIZES[heroScreenForImage(image)].ratio}).
                                {image.width && image.height
                                  ? ` This file is ${image.width} × ${image.height} px.`
                                  : ""}
                              </span>
                            </label>
                          ) : null}

                          {isEditing ? (
                            <>
                              <label className="block text-sm">
                                <span className="text-charcoal-muted">
                                  Replace photo
                                </span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) =>
                                    void onReplaceFileChange(
                                      e.target.files?.[0] ?? null,
                                    )
                                  }
                                  className="mt-1 block w-full rounded-lg border border-charcoal/15 bg-cream px-3 py-2.5 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-charcoal file:px-3 file:py-1.5 file:text-xs file:font-medium file:uppercase file:tracking-[0.12em] file:text-cream"
                                />
                                {image.folder === "hero" ? (
                                  <div className="mt-2">
                                    <HeroSizeGuide
                                      active={heroScreenForImage(image)}
                                      fileSize={replaceSize}
                                    />
                                  </div>
                                ) : replaceSize ? (
                                  <span className="mt-1 block text-xs text-charcoal-muted">
                                    Selected file is {formatSize(replaceSize)}.
                                  </span>
                                ) : null}
                              </label>
                            </>
                          ) : null}

                          <div className="flex items-center gap-2">
                            <AdminButton
                              size="sm"
                              variant="secondary"
                              disabled={index === 0 || reordering}
                              aria-label="Move earlier"
                              onClick={() => void moveImage(image, -1)}
                            >
                              ←
                            </AdminButton>
                            <AdminButton
                              size="sm"
                              variant="secondary"
                              disabled={index === group.length - 1 || reordering}
                              aria-label="Move later"
                              onClick={() => void moveImage(image, 1)}
                            >
                              →
                            </AdminButton>
                            {isEditing ? (
                              <>
                                <AdminButton
                                  size="sm"
                                  variant="charcoal"
                                  disabled={savingEdit}
                                  onClick={() => void saveEdit(image)}
                                >
                                  {savingEdit ? "Saving…" : "Save"}
                                </AdminButton>
                                <AdminButton
                                  size="sm"
                                  variant="secondary"
                                  disabled={savingEdit}
                                  onClick={cancelEdit}
                                >
                                  Cancel
                                </AdminButton>
                              </>
                            ) : (
                              <AdminButton
                                size="sm"
                                variant="charcoal"
                                onClick={() => startEdit(image)}
                              >
                                Edit
                              </AdminButton>
                            )}
                            <AdminButton
                              size="sm"
                              variant="dangerSoft"
                              className="ml-auto"
                              onClick={() => void remove(image._id)}
                            >
                              Delete
                            </AdminButton>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
