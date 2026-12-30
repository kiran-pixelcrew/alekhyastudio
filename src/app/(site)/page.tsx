import { Hero } from "@/components/home/Hero";
import { ServicesOverview } from "@/components/home/ServicesOverview";
import { WhyAlekhya } from "@/components/home/WhyAlekhya";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { workPhotographyItems } from "@/data/work";
import { getSelectedWorkImages } from "@/lib/gallery";
import { withBustedSrc } from "@/lib/publicAsset";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const selectedWork = await getSelectedWorkImages();
  const photos =
    selectedWork && selectedWork.length > 0
      ? selectedWork.slice(0, 14).map((image) => ({
          id: image.id,
          src: image.src,
          alt: image.alt,
          aspect: image.aspect,
          width: image.width,
          height: image.height,
          offsetX: image.offsetX,
          offsetY: image.offsetY,
          zoom: image.zoom,
        }))
      : withBustedSrc(workPhotographyItems.slice(0, 14)).map((item) => ({
          id: item.id,
          src: item.src,
          alt: item.alt,
          aspect: item.aspect,
        }));

  return (
    <>
      <Hero />
      <FeaturedWork items={photos} />
      <ServicesOverview />
      <WhyAlekhya />
    </>
  );
}
