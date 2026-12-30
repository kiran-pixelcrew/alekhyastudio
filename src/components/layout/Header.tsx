"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navLinks, serviceNavLinks, site } from "@/data/site";
import { Button } from "@/components/shared/Button";
import { NavSlideLink, NavSlideText } from "@/components/shared/NavSlideLink";
import Image from "next/image";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const servicesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  function closeMenus() {
    setOpen(false);
    setServicesOpen(false);
    setMobileServicesOpen(false);
  }

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        servicesRef.current &&
        !servicesRef.current.contains(event.target as Node)
      ) {
        setServicesOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-cream/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:h-20 md:px-8">
        <Link
          href="/"
          className="font-display flex items-center gap-2 text-xl tracking-tight text-charcoal md:text-[1.35rem]"
          aria-label={`${site.displayName} home`}
          onClick={closeMenus}
        >
          <Image
            src="/logo.png"
            alt=""
            width={100}
            height={100}
            className="h-8 w-auto md:h-9"
          />
          Alekhya<span className="text-charcoal-muted">Studio</span>
        </Link>

        <nav
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 lg:flex"
          aria-label="Primary"
        >
          <NavSlideLink
            href="/work"
            active={pathname === "/work" || pathname.startsWith("/work/")}
            onClick={closeMenus}
          >
            Work
          </NavSlideLink>
          <div ref={servicesRef} className="relative">
            <button
              type="button"
              className="group inline-flex items-center gap-1 text-charcoal"
              aria-expanded={servicesOpen}
              aria-haspopup="true"
              onClick={() => setServicesOpen((value) => !value)}
            >
              <NavSlideText>Services</NavSlideText>
              <span aria-hidden className="text-[0.65rem]">
                ▾
              </span>
            </button>
            {servicesOpen ? (
              <div className="absolute left-1/2 top-full z-50 mt-3 min-w-[220px] -translate-x-1/2 rounded-2xl border border-charcoal/8 bg-cream py-2 shadow-[0_16px_40px_-24px_rgba(0,0,0,0.35)]">
                {serviceNavLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="block px-4 py-2.5 text-sm text-charcoal-muted transition hover:bg-cream-soft hover:text-charcoal"
                    onClick={closeMenus}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
          {navLinks
            .filter((link) => link.href !== "/work")
            .map((link) => (
              <NavSlideLink
                key={link.href}
                href={link.href}
                active={
                  pathname === link.href ||
                  pathname.startsWith(`${link.href}/`)
                }
                onClick={closeMenus}
              >
                {link.label}
              </NavSlideLink>
            ))}
        </nav>

        <div className="hidden lg:block">
          <Button href="/contact" variant="primary" size="sm">
            Let&apos;s talk ↗
          </Button>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-charcoal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">{open ? "Close" : "Menu"}</span>
          <span aria-hidden className="flex w-5 flex-col gap-1.5">
            <span
              className={[
                "h-px w-full bg-current transition duration-300",
                open ? "translate-y-[3.5px] rotate-45" : "",
              ].join(" ")}
            />
            <span
              className={[
                "h-px w-full bg-current transition duration-300",
                open ? "opacity-0" : "",
              ].join(" ")}
            />
            <span
              className={[
                "h-px w-full bg-current transition duration-300",
                open ? "-translate-y-[3.5px] -rotate-45" : "",
              ].join(" ")}
            />
          </span>
        </button>
      </div>

      <div
        id="mobile-nav"
        className={[
          "mobile-nav-panel border-t border-charcoal/8 bg-cream lg:hidden",
          open ? "is-open" : "",
        ].join(" ")}
      >
        <div>
          <nav
            className="mx-auto flex max-w-7xl flex-col gap-1 px-5 py-6"
            aria-label="Mobile"
          >
            <Link
              href="/work"
              className="rounded-xl px-3 py-3 text-lg text-charcoal transition hover:bg-cream-soft"
              onClick={closeMenus}
            >
              Work
            </Link>
            <button
              type="button"
              className="flex items-center justify-between rounded-xl px-3 py-3 text-lg text-charcoal transition hover:bg-cream-soft"
              aria-expanded={mobileServicesOpen}
              onClick={() => setMobileServicesOpen((value) => !value)}
            >
              Services
              <span aria-hidden className="text-sm">
                {mobileServicesOpen ? "▴" : "▾"}
              </span>
            </button>
            {mobileServicesOpen ? (
              <div className="ml-4 flex flex-col gap-1 border-l border-charcoal/10 pl-4">
                {serviceNavLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="rounded-xl px-3 py-2 text-base text-charcoal-muted transition hover:bg-cream-soft hover:text-charcoal"
                    onClick={closeMenus}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            ) : null}

            {navLinks
              .filter((link) => link.href !== "/work")
              .map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-xl px-3 py-3 text-lg text-charcoal transition hover:bg-cream-soft"
                  onClick={closeMenus}
                >
                  {link.label}
                </Link>
              ))}
            <div className="mt-4 px-3">
              <Button href="/contact" variant="primary" className="w-full">
                Let&apos;s talk ↗
              </Button>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
