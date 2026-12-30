import { SectionHeading } from "@/components/shared/SectionHeading";

const nrityankur = {
  id: "J66nzmrtnPE",
  title:
    "Nrityankur Dance Academy 2026 I Alekhya Dance Photography I Alekhya Studio",
};

const siriGannadam = {
  id: "t_zHCrayH0M",
  title: "Siri Gannadam Gelge I Alekhya Dance Photography ! Alekhya Studio",
};

function YouTubeEmbed({ id, title }: { id: string; title: string }) {
  return (
    <div className="relative mt-10 aspect-video w-full overflow-hidden border border-charcoal/10 bg-charcoal">
      <iframe
        src={`https://www.youtube.com/embed/${id}`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        loading="lazy"
        className="absolute inset-0 h-full w-full"
      />
    </div>
  );
}

/** YouTube films shown on both /videography and the Work page's Videography tab. */
export function FeaturedFilms() {
  return (
    <>
      <SectionHeading
        eyebrow="Watch"
        title="Nrityankur Dance Academy 2026"
        description="A performance film from Alekhya Studio."
      />
      <YouTubeEmbed {...nrityankur} />
      <div className="mt-16">
        <SectionHeading title={siriGannadam.title} />
        <YouTubeEmbed {...siriGannadam} />
      </div>
    </>
  );
}
