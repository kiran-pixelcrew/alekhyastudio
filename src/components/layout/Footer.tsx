import Image from "next/image";
import Link from "next/link";
import { footerLinks, site } from "@/data/site";
import { Button } from "@/components/shared/Button";
import { FadeIn } from "@/components/shared/FadeIn";
import { NavSlideLink } from "@/components/shared/NavSlideLink";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={className ?? "h-4 w-4 fill-current"}
    >
      <path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.9.2 2.3.4.6.2 1 .5 1.5 1 .4.4.7.9 1 1.5.2.4.4 1.1.4 2.3.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.2 1.9-.4 2.3-.2.6-.5 1-1 1.5-.4.4-.9.7-1.5 1-.4.2-1.1.4-2.3.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.9-.2-2.3-.4-.6-.2-1-.5-1.5-1-.4-.4-.7-.9-1-1.5-.2-.4-.4-1.1-.4-2.3C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9c.1-1.2.2-1.9.4-2.3.2-.6.5-1 1-1.5.4-.4.9-.7 1.5-1 .4-.2 1.1-.4 2.3-.4C8.4 2.2 8.8 2.2 12 2.2Zm0 1.8c-3.2 0-3.5 0-4.8.1-1 .1-1.6.2-1.9.4-.5.2-.8.4-1.1.7-.3.3-.5.6-.7 1.1-.2.4-.3.9-.4 1.9-.1 1.2-.1 1.6-.1 4.8s0 3.5.1 4.8c.1 1 .2 1.6.4 1.9.2.5.4.8.7 1.1.3.3.6.5 1.1.7.4.2.9.3 1.9.4 1.2.1 1.6.1 4.8.1s3.5 0 4.8-.1c1-.1 1.6-.2 1.9-.4.5-.2.8-.4 1.1-.7.3-.3.5-.6.7-1.1.2-.4.3-.9.4-1.9.1-1.2.1-1.6.1-4.8s0-3.5-.1-4.8c-.1-1-.2-1.6-.4-1.9-.2-.5-.4-.8-.7-1.1-.3-.3-.6-.5-1.1-.7-.4-.2-.9-.3-1.9-.4-1.3-.1-1.6-.1-4.8-.1Zm0 3.1a4.9 4.9 0 1 1 0 9.8 4.9 4.9 0 0 1 0-9.8Zm0 1.8a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2Zm6.2-2.1a1.1 1.1 0 1 1-2.3 0 1.1 1.1 0 0 1 2.3 0Z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="bg-charcoal text-cream">
      <div className="px-5 md:px-8">
        <div className="mx-auto max-w-7xl py-16 md:py-24">
        <FadeIn>
          <h2 className="max-w-3xl font-display text-4xl tracking-tight text-cream md:text-6xl">
            Let&apos;s start creating together
          </h2>
          <div className="mt-8">
            <Button href={site.whatsapp} external variant="secondary" size="lg">
              Let&apos;s talk ↗
            </Button>
          </div>
        </FadeIn>

        <div className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.3fr)_repeat(2,minmax(0,0.7fr))]">
          <div>
            <Link
              href="/"
              aria-label={`${site.displayName} home`}
              className="flex items-center gap-2 font-display text-xl tracking-tight text-cream"
            >
              <Image
                src="/logo.png"
                alt=""
                width={100}
                height={100}
                className="h-8 w-auto"
              />
              Alekhya Studio
            </Link>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-cream/60">
              {site.mission} Based in {site.location}.
            </p>
            <div className="mt-5 space-y-1.5 text-sm text-cream/70">
              <p>
                <a
                  href={`mailto:${site.email}`}
                  className="transition hover:text-cream"
                >
                  {site.email}
                </a>
              </p>
              <p>
                <a
                  href={`tel:${site.phone.replace(/\s/g, "")}`}
                  className="transition hover:text-cream"
                >
                  {site.phone}
                </a>
              </p>
              <p>{site.location}</p>
            </div>
          </div>

          {footerLinks.map((group) => (
            <div key={group.title}>
              <p className="text-sm text-cream/45">{group.title}</p>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <NavSlideLink
                      href={link.href}
                      external={"external" in link && link.external}
                      tone="light"
                      className="text-sm text-cream/80"
                    >
                      {link.label}
                    </NavSlideLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-cream/10 pt-6 text-xs text-cream/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.displayName}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <a
              href={site.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center transition hover:text-cream"
              aria-label="Instagram"
            >
              <InstagramIcon className="h-5 w-5 fill-current" />
            </a>
            <a
              href={site.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-cream"
            >
              WhatsApp
            </a>
          </div>
        </div>
        </div>
      </div>
    </footer>
  );
}
