import { NextResponse } from "next/server";
import { jsonError, requireAdmin } from "@/lib/admin-api";
import { getCloudinary } from "@/lib/cloudinary";
import { GalleryImage } from "@/models/GalleryImage";

export async function POST(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError("Invalid form data.");
  }

  const idRaw = formData.get("id");
  const file = formData.get("file");
  const id = typeof idRaw === "string" ? idRaw : "";

  if (!id) return jsonError("Image id is required.");
  if (!(file instanceof File)) return jsonError("A file is required.");

  const image = await GalleryImage.findById(id);
  if (!image) return jsonError("Image not found.", 404);

  const bytes = Buffer.from(await file.arrayBuffer());
  const dataUri = `data:${file.type || "image/jpeg"};base64,${bytes.toString("base64")}`;

  try {
    const cloudinary = getCloudinary();
    const result = await cloudinary.uploader.upload(dataUri, {
      folder:
        image.folder === "hero" && image.heroTarget === "mobile"
          ? "alekhyastudio/hero/mobile"
          : `alekhyastudio/${image.folder}`,
      resource_type: "image",
    });

    const previousPublicId = image.publicId;
    image.publicId = result.public_id;
    image.url = result.url;
    image.secureUrl = result.secure_url;
    image.width = result.width;
    image.height = result.height;
    image.format = result.format;
    image.bytes = result.bytes;
    await image.save();

    try {
      await cloudinary.uploader.destroy(previousPublicId);
    } catch (cloudError) {
      console.error("Cloudinary replace cleanup failed:", cloudError);
    }

    return NextResponse.json({ image });
  } catch (uploadError) {
    console.error("Replace failed:", uploadError);
    return NextResponse.json(
      { error: "Unable to replace image right now." },
      { status: 500 },
    );
  }
}
