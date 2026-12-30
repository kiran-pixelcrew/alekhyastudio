import { Schema, models, model, type InferSchemaType } from "mongoose";
import { GALLERY_FOLDER_ENUM } from "@/lib/gallery-folders";

const GalleryImageSchema = new Schema(
  {
    publicId: { type: String, required: true, unique: true },
    url: { type: String, required: true },
    secureUrl: { type: String, required: true },
    folder: {
      type: String,
      enum: GALLERY_FOLDER_ENUM,
      default: "general",
    },
    alt: { type: String, trim: true, default: "" },
    width: { type: Number },
    height: { type: Number },
    format: { type: String, default: "" },
    bytes: { type: Number },
    /** When true, image is shown on the public site for its folder. */
    selected: { type: Boolean, default: false },
    /**
     * Bento tile shape on the site.
     * auto = infer from width/height; portrait = 9:16; landscape = 16:9.
     */
    displayAspect: {
      type: String,
      enum: ["auto", "portrait", "landscape"],
      default: "auto",
    },
    sortOrder: { type: Number, default: 0 },
    /**
     * Hero slideshow placement. desktop and mobile are separate carousels.
     * Ignored unless folder is "hero".
     */
    heroTarget: {
      type: String,
      enum: ["desktop", "mobile", "both"],
      default: "both",
    },
    desktopPosition: { type: String, default: "" },
    mobilePosition: { type: String, default: "" },
    /** Pixel offset from the Work gallery slot, applied on the public site. */
    offsetX: { type: Number, default: 0 },
    offsetY: { type: Number, default: 0 },
    /** Manual size inside the slot: 1 fills it, smaller shrinks the photo. */
    zoom: { type: Number, default: 1 },
  },
  { timestamps: true },
);

GalleryImageSchema.index({ folder: 1, selected: 1, sortOrder: 1 });

export type GalleryImageDocument = InferSchemaType<
  typeof GalleryImageSchema
> & {
  _id: Schema.Types.ObjectId;
};

// Hot reload can keep a stale compiled model without new paths — rebuild if needed.
const existing = models.GalleryImage;
const folderEnum = existing?.schema.path("folder") as
  | { enumValues?: string[] }
  | undefined;
if (
  existing &&
  (!existing.schema.path("displayAspect") ||
    !existing.schema.path("heroTarget") ||
    !existing.schema.path("offsetX") ||
    !existing.schema.path("zoom") ||
    !folderEnum?.enumValues?.includes("about"))
) {
  delete models.GalleryImage;
}

export const GalleryImage =
  models.GalleryImage || model("GalleryImage", GalleryImageSchema);
