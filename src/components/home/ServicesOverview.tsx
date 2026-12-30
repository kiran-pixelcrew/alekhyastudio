"use client";

import Link from "next/link";
import { useState } from "react";
import { FadeIn } from "@/components/shared/FadeIn";
import { threeCrafts } from "@/data/site";

export function ServicesOverview() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-7xl">
        <FadeIn>
          <p className="text-sm text-charcoal-muted">{threeCrafts.eyebrow}</p>
        </FadeIn>

        <ul className="mt-8 divide-y divide-charcoal/10 border-y border-charcoal/10">
          {threeCrafts.cards.map((card, index) => {
            const open = openIndex === index;
            return (
              <li key={card.title}>
                <FadeIn delay={index * 60}>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-6 py-6 text-left md:py-7"
                    aria-expanded={open}
                    onClick={() =>
                      setOpenIndex((current) =>
                        current === index ? null : index,
                      )
                    }
                  >
                    <span className="font-display text-2xl tracking-tight text-charcoal md:text-4xl">
                      {card.title}
                    </span>
                    <span
                      aria-hidden
                      className={[
                        "text-2xl leading-none text-charcoal transition-transform duration-300",
                        open ? "rotate-45" : "",
                      ].join(" ")}
                    >
                      +
                    </span>
                  </button>
                  <div
                    className={["accordion-panel", open ? "is-open" : ""].join(
                      " ",
                    )}
                  >
                    <div>
                      <div className="pb-8 md:max-w-2xl">
                        <p className="text-lg text-charcoal">{card.tagline}</p>
                        <p className="mt-3 text-charcoal-muted leading-relaxed">
                          {card.description}
                        </p>
                        <Link
                          href={card.cta.href}
                          className="mt-5 inline-flex text-sm font-medium text-charcoal underline-offset-4 hover:underline"
                        >
                          {card.cta.label} ↗
                        </Link>
                      </div>
                    </div>
                  </div>
                </FadeIn>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
