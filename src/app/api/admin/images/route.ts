import { NextResponse } from "next/server";
import { jsonError, requireAdmin } from "@/lib/admin-api";
import { GALLERY_FOLDERS } from "@/lib/cloudinary";
import { GalleryImage } from "@/models/GalleryImage";

const OFFSET_LIMIT = 4000;

function clampOffset(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return Math.max(-OFFSET_LIMIT, Math.min(OFFSET_LIMIT, Math.round(value)));
}

export async function GET(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const folder = searchParams.get("folder");
  const selected = searchParams.get("selected");

  const filter: Record<string, unknown> = {
    folder: { $in: [...GALLERY_FOLDERS] },
  };
  if (folder && (GALLERY_FOLDERS as readonly string[]).includes(folder)) {
    filter.folder = folder;
  }
  if (selected === "true") filter.selected = true;
  if (selected === "false") filter.selected = false;

  const images = await GalleryImage.find(filter)
    .sort({ folder: 1, sortOrder: 1, createdAt: 1 })
    .lean();

  return NextResponse.json({ images });
}

export async function PATCH(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request body.");
  }

  if (!body || typeof body !== "object") {
    return jsonError("Invalid request body.");
  }

  const data = body as Record<string, unknown>;
  const id = typeof data.id === "string" ? data.id : "";
  if (!id) return jsonError("Image id is required.");

  const updates: Record<string, unknown> = {};
  if (typeof data.selected === "boolean") updates.selected = data.selected;
  if (typeof data.alt === "string") updates.alt = data.alt.trim();
  if (typeof data.sortOrder === "number") updates.sortOrder = data.sortOrder;
  if (
    data.displayAspect === "auto" ||
    data.displayAspect === "portrait" ||
    data.displayAspect === "landscape"
  ) {
    updates.displayAspect = data.displayAspect;
  }
  if (
    typeof data.folder === "string" &&
    (GALLERY_FOLDERS as readonly string[]).includes(data.folder)
  ) {
    updates.folder = data.folder;
  }
  if (
    data.heroTarget === "desktop" ||
    data.heroTarget === "mobile" ||
    data.heroTarget === "both"
  ) {
    updates.heroTarget = data.heroTarget;
  }
  if (typeof data.desktopPosition === "string") {
    updates.desktopPosition = data.desktopPosition.trim();
  }
  if (typeof data.mobilePosition === "string") {
    updates.mobilePosition = data.mobilePosition.trim();
  }
  const offsetX = clampOffset(data.offsetX);
  const offsetY = clampOffset(data.offsetY);
  if (offsetX !== null) updates.offsetX = offsetX;
  if (offsetY !== null) updates.offsetY = offsetY;
  if (typeof data.zoom === "number" && Number.isFinite(data.zoom)) {
    updates.zoom = Math.max(0.5, Math.min(2, data.zoom));
  }

  const current = await GalleryImage.findById(id).lean();
  if (!current) return jsonError("Image not found.", 404);

  const image = await GalleryImage.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true, runValidators: true },
  ).lean();

  if (!image) return jsonError("Image not found.", 404);

  if (updates.selected === true && image.folder === "about") {
    await GalleryImage.updateMany(
      { folder: "about", _id: { $ne: image._id } },
      { $set: { selected: false } },
    );
  }

  return NextResponse.json({ image });
}

export async function PUT(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request body.");
  }

  if (!body || typeof body !== "object") {
    return jsonError("Invalid request body.");
  }

  const data = body as Record<string, unknown>;
  const folder =
    typeof data.folder === "string" &&
    (GALLERY_FOLDERS as readonly string[]).includes(data.folder)
      ? data.folder
      : "";
  const order = Array.isArray(data.order)
    ? data.order.filter((id): id is string => typeof id === "string" && id.length > 0)
    : [];

  if (!folder) return jsonError("Folder is required.");
  if (order.length === 0) return jsonError("Image order is required.");

  const images = await GalleryImage.find({
    folder,
    _id: { $in: order },
  })
    .select("_id")
    .lean();

  if (images.length !== order.length) {
    return jsonError("One or more images could not be reordered.");
  }

  await Promise.all(
    order.map((id, index) =>
      GalleryImage.updateOne({ _id: id, folder }, { $set: { sortOrder: index + 1 } }),
    ),
  );

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return jsonError("Image id is required.");

  const image = await GalleryImage.findById(id);
  if (!image) return jsonError("Image not found.", 404);

  try {
    const { getCloudinary } = await import("@/lib/cloudinary");
    await getCloudinary().uploader.destroy(image.publicId);
  } catch (cloudError) {
    console.error("Cloudinary delete failed:", cloudError);
  }

  await image.deleteOne();
  return NextResponse.json({ ok: true });
}
