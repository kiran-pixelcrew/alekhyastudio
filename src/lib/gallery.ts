import { unstable_noStore as noStore } from "next/cache";
import { about } from "@/data/about";
import type { HeroSlide } from "@/data/hero";
import { getHeroSlides as getStaticHeroSlides } from "@/data/hero";
import type { BentoAspect } from "@/lib/bentoGrid";
import { heroScreenForImage } from "@/lib/gallery-folders";

export type AboutIntroImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type GalleryMediaItem = {
  id: string;
  src: string;
  alt: string;
  aspect: BentoAspect;
  width?: number;
  height?: number;
};

export type DisplayAspect = "auto" | "portrait" | "landscape";

export function aspectFromDimensions(
  width?: number | null,
  height?: number | null,
): BentoAspect {
  if (!width || !height || width <= 0 || height <= 0) {
    return "portrait";
  }
  const ratio = width / height;
  if (ratio >= 1.2) return "landscape";
  if (ratio <= 0.85) return "portrait";
  return "square";
}

export function resolveDisplayAspect(
  displayAspect: DisplayAspect | string | null | undefined,
  width?: number | null,
  height?: number | null,
): BentoAspect {
  if (displayAspect === "portrait" || displayAspect === "landscape") {
    return displayAspect;
  }
  return aspectFromDimensions(width, height);
}

export async function getSelectedHeroSlides(): Promise<HeroSlide[]> {
  noStore();

  try {
    if (!process.env.MONGODB_URI) {
      return getStaticHeroSlides();
    }

    const { connectDb } = await import("@/lib/db");
    const { GalleryImage } = await import("@/models/GalleryImage");
    await connectDb();

    const images = await GalleryImage.find({
      folder: "hero",
      selected: true,
    })
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    if (images.length === 0) {
      return getStaticHeroSlides();
    }

    return images.map((image, index) => {
      const screen = heroScreenForImage(image);
      return {
        id: String(image._id),
        desktop: image.secureUrl,
        mobile: image.secureUrl,
        alt: image.alt || `Hero image ${index + 1}`,
        screen,
        desktopPosition: image.desktopPosition || undefined,
        mobilePosition: image.mobilePosition || undefined,
      };
    });
  } catch (error) {
    console.error("Failed to load hero images from database:", error);
    return getStaticHeroSlides();
  }
}

export async function getSelectedAboutImage(): Promise<AboutIntroImage> {
  noStore();

  try {
    if (!process.env.MONGODB_URI) {
      return about.introImage;
    }

    const { connectDb } = await import("@/lib/db");
    const { GalleryImage } = await import("@/models/GalleryImage");
    await connectDb();

    const image = await GalleryImage.findOne({
      folder: "about",
      selected: true,
    })
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    if (!image) {
      return about.introImage;
    }

    return {
      src: image.secureUrl,
      alt: image.alt || about.introImage.alt,
      width: image.width || about.introImage.width,
      height: image.height || about.introImage.height,
    };
  } catch (error) {
    console.error("Failed to load about image from database:", error);
    return about.introImage;
  }
}

export async function getSelectedWorkImages() {
  noStore();

  try {
    if (!process.env.MONGODB_URI) return null;

    const { connectDb } = await import("@/lib/db");
    const { GalleryImage } = await import("@/models/GalleryImage");
    await connectDb();

    const images = await GalleryImage.find({
      folder: "work",
      selected: true,
    })
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    if (images.length === 0) return null;

    return images.map((image, index) => ({
      id: String(image._id),
      src: image.secureUrl,
      alt: image.alt || `Portfolio image ${index + 1}`,
      category: "photography" as const,
      aspect: resolveDisplayAspect(
        image.displayAspect,
        image.width,
        image.height,
      ),
      width: image.width || undefined,
      height: image.height || undefined,
      offsetX: typeof image.offsetX === "number" ? image.offsetX : 0,
      offsetY: typeof image.offsetY === "number" ? image.offsetY : 0,
      zoom: typeof image.zoom === "number" ? image.zoom : 1,
    }));
  } catch (error) {
    console.error("Failed to load work images from database:", error);
    return null;
  }
}

