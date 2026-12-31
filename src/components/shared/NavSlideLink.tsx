import Link from "next/link";
import type { ReactNode } from "react";

type NavSlideLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
  active?: boolean;
  onClick?: () => void;
  external?: boolean;
  tone?: "dark" | "light";
};

export function NavSlideLink({
  href,
  children,
  className = "",
  active = false,
  onClick,
  external = false,
  tone = "dark",
}: NavSlideLinkProps) {
  const label = typeof children === "string" ? children : null;
  const classes = [
    "nav-slide text-[0.95rem] transition-colors",
    tone === "light" ? "text-cream" : "text-charcoal",
    active ? "opacity-100" : "",
    className,
  ].join(" ");

  const content = label ? (
    <span className="nav-slide-track">
      <span className="nav-slide-copy">{label}</span>
      <span className="nav-slide-copy" aria-hidden>
        {label}
      </span>
    </span>
  ) : (
    children
  );

  if (external) {
    return (
      <a
        href={href}
        className={classes}
        onClick={onClick}
        target="_blank"
        rel="noopener noreferrer"
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} onClick={onClick}>
      {content}
    </Link>
  );
}

export function NavSlideText({
  children,
  className = "",
}: {
  children: string;
  className?: string;
}) {
  return (
    <span className={["nav-slide text-[0.95rem]", className].join(" ")}>
      <span className="nav-slide-track">
        <span className="nav-slide-copy">{children}</span>
        <span className="nav-slide-copy" aria-hidden>
          {children}
        </span>
      </span>
    </span>
  );
}
