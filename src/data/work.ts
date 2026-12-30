import { pastSites } from "./web";
import type { PhotoItem } from "./photography";

export type WorkCategory =
  | "photography"
  | "videography"
  | "websites&portfolios";

export const workCategories: { id: WorkCategory; label: string }[] = [
  { id: "photography", label: "Dance Photography" },
  { id: "videography", label: "Videography" },
  { id: "websites&portfolios", label: "Websites & Portfolios" },
];

export type WorkItem = {
  id: string;
  title: string;
  category: WorkCategory;
  alt: string;
  src: string;
  aspect: "portrait" | "landscape" | "square";
  href?: string;
  width?: number;
  height?: number;
  offsetX?: number;
  offsetY?: number;
  zoom?: number;
};

/** Local /images/work files were removed; photography now comes from admin uploads. */
export const workPhotographyItems: PhotoItem[] = [];

export const workItems: WorkItem[] = [
  ...workPhotographyItems.map((item) => ({
    id: `w-${item.id}`,
    title: item.title,
    category: "photography" as const,
    alt: item.alt,
    src: item.src,
    aspect: item.aspect,
  })),
  ...pastSites.map((item) => ({
    id: `w-${item.id}`,
    title: item.title,
    category: "websites&portfolios" as const,
    alt: item.alt,
    src: item.src,
    aspect: "landscape" as const,
    href: item.href,
  })),
];

export const featuredWork = workItems
  .filter((item) => item.category === "photography")
  .slice(0, 12);
