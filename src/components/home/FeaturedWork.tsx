import { FadeIn } from "@/components/shared/FadeIn";
import { Button } from "@/components/shared/Button";
import { PhotoBento, type PhotoBentoItem } from "@/components/work/PhotoBento";

type FeaturedWorkProps = {
  items: PhotoBentoItem[];
};

export function FeaturedWork({ items }: FeaturedWorkProps) {
  if (items.length === 0) return null;

  return (
    <section className="px-5 pb-20 md:px-8 md:pb-28">
      <div className="mx-auto max-w-7xl">
        <PhotoBento items={items} />
        <FadeIn>
          <div className="mt-10 flex justify-start">
            <Button href="/#work" variant="secondary" size="lg">
              See all work ↗
            </Button>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
