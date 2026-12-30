import type { Metadata } from "next";
import Image from "next/image";
import { FadeIn } from "@/components/shared/FadeIn";
import { Button } from "@/components/shared/Button";
import { CTABanner } from "@/components/shared/CTABanner";
import { LetterReveal } from "@/components/shared/LetterReveal";
import { about } from "@/data/about";
import { site } from "@/data/site";
import { getSelectedAboutImage } from "@/lib/gallery";

export const metadata: Metadata = {
  title: "About",
  description:
    "Founded by a dancer, choreographer, photographer, and designer, Alekhya Studio brings every creative service under one artistic vision.",
};

export default async function AboutPage() {
  const introImage = await getSelectedAboutImage();

  return (
    <>
      <section className="bg-cream px-5 pb-16 pt-28 md:px-8 md:pb-24 md:pt-36">
        <div className="mx-auto grid max-w-7xl items-start gap-10 md:grid-cols-[auto_1fr] md:gap-12 lg:gap-12">
          <div
            className="hero-fade"
            style={{ animationDelay: "80ms" }}
          >
            <div className="aspect-[5/7] w-3/4 overflow-hidden bg-cream-deep md:w-[456px] md:max-w-full">
              <Image
                src={introImage.src}
                alt={introImage.alt}
                width={introImage.width}
                height={introImage.height}
                className="h-full w-full object-cover"
                sizes="(max-width: 768px) 75vw, 456px"
                unoptimized={
                  introImage.src.startsWith("/images/") ||
                  introImage.src.includes("res.cloudinary.com")
                }
                priority
              />
            </div>
            <div className="mt-5 w-full text-left">
              <p className="font-display text-2xl leading-tight text-charcoal">
                {about.founder.name}
              </p>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-charcoal-muted">
                {about.founder.designation}
              </p>
            </div>
          </div>

          <div className="self-start text-left">
            <h1 className="max-w-4xl font-display text-4xl leading-[1.12] tracking-tight text-charcoal sm:text-5xl md:text-6xl">
              <LetterReveal text="About Alekhya Studio" delay={80} />
            </h1>
            <p
              className="hero-fade mt-4 max-w-2xl text-base leading-relaxed text-charcoal-muted md:text-lg"
              style={{ animationDelay: "220ms" }}
            >
              Artists creating for artists—bringing your performances,
              milestones, and creative journey to life through photography,
              films, and digital experiences.
            </p>

            <FadeIn className="mt-10">
              <div className="space-y-6 text-lg leading-relaxed text-charcoal-muted">
                {about.intro.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </FadeIn>

            <FadeIn>
              <p className="mt-10 font-display text-3xl leading-snug text-charcoal md:text-4xl">
                {about.headline}
              </p>
            </FadeIn>

            <FadeIn>
              <div className="mt-10 space-y-6 text-lg leading-relaxed text-charcoal-muted">
                {about.story.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </FadeIn>
          </div>
        </div>

        <div className="mx-auto mt-16 max-w-7xl text-left md:mt-20">
          <FadeIn>
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-terracotta">
              How We Work
            </p>
            <ul className="mt-6 space-y-8">
              {about.howWeWork.map((item) => (
                <li key={item.title} className="border-l-2 border-teal/40 pl-5">
                  <h2 className="font-display text-2xl text-charcoal md:text-3xl">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-lg leading-relaxed text-charcoal-muted">
                    {item.text}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-10 border-t border-charcoal/10 pt-8 font-display text-2xl leading-snug text-charcoal md:text-3xl">
              {about.closing}
            </p>
          </FadeIn>

          <FadeIn className="mt-12">
            <Button href="/contact" variant="primary" size="lg" arrow>
              Book your event
            </Button>
          </FadeIn>
        </div>
      </section>

      <CTABanner
        title="Work with Alekhya Studio"
        description={`Based in ${site.location} — serving dancers, choreographers, gurus, and academies across India.`}
        primary={{ href: "/contact", label: "Get in touch" }}
        secondary={{ href: site.whatsapp, label: "WhatsApp Us", external: true }}
      />
    </>
  );
}
