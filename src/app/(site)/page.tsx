import { Suspense } from "react";
import { Hero } from "@/components/home/Hero";
import { ServicesOverview } from "@/components/home/ServicesOverview";
import { WhyAlekhya } from "@/components/home/WhyAlekhya";
import { WorkGallery } from "@/components/work/WorkGallery";
import { workItems, type WorkItem } from "@/data/work";
import { getSelectedHeroSlides, getSelectedWorkImages } from "@/lib/gallery";
import { getSelectedVideos } from "@/lib/videos";
import { withBustedSrc } from "@/lib/publicAsset";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [selectedWork, videos, heroSlides] = await Promise.all([
    getSelectedWorkImages(),
    getSelectedVideos(),
    getSelectedHeroSlides(),
  ]);

  const staticItems = withBustedSrc(workItems);
  let items: WorkItem[] = staticItems;

  if (selectedWork && selectedWork.length > 0) {
    const nonPhoto = items.filter((item) => item.category !== "photography");
    const photoItems: WorkItem[] = selectedWork.map((image) => ({
      id: image.id,
      title: image.alt,
      category: "photography",
      alt: image.alt,
      src: image.src,
      aspect: image.aspect,
      width: image.width,
      height: image.height,
      offsetX: image.offsetX,
      offsetY: image.offsetY,
      zoom: image.zoom,
    }));
    items = [...photoItems, ...nonPhoto];
  }

  return (
    <>
      <Hero slides={heroSlides} />
      <section
        id="work"
        className="scroll-mt-16 px-5 pt-[40px] pb-16 md:scroll-mt-20 md:px-8 md:pb-24"
      >
        <div className="mx-auto max-w-7xl">
          <Suspense fallback={<p className="text-charcoal-muted">Loading work…</p>}>
            <WorkGallery items={items} videos={videos} />
          </Suspense>
        </div>
      </section>
      <ServicesOverview />
      <WhyAlekhya />
    </>
  );
}
