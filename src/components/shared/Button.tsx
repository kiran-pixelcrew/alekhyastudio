import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "teal";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-button text-cream hover:bg-button-deep focus-visible:outline-button",
  secondary:
    "bg-cream-deep text-charcoal hover:bg-sand focus-visible:outline-charcoal",
  ghost:
    "bg-transparent text-charcoal border border-charcoal/15 hover:border-charcoal hover:bg-cream-soft focus-visible:outline-charcoal",
  teal: "bg-charcoal text-cream hover:bg-teal-soft focus-visible:outline-charcoal",
};

const sizes: Record<Size, string> = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-sm tracking-wide",
  lg: "px-8 py-3.5 text-base tracking-wide",
};

type Common = {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  arrow?: boolean;
};

export function ButtonArrow() {
  return (
    <span className="btn-arrow" aria-hidden>
      ↗
    </span>
  );
}

type ButtonAsButton = Common &
  Omit<ComponentProps<"button">, "children" | "className"> & {
    href?: undefined;
  };

type ButtonAsLink = Common & {
  href: string;
  external?: boolean;
};

export function Button(props: ButtonAsButton | ButtonAsLink) {
  const {
    children,
    variant = "primary",
    size = "md",
    className = "",
    arrow = false,
  } = props;

  const classes = [
    "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors duration-300",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
    "disabled:cursor-not-allowed disabled:opacity-60",
    variants[variant],
    sizes[size],
    className,
  ].join(" ");

  const content = renderButtonContent(children, arrow);

  if ("href" in props && props.href) {
    if (props.external || /^https?:\/\//.test(props.href)) {
      return (
        <a
          href={props.href}
          className={classes}
          target="_blank"
          rel="noopener noreferrer"
        >
          {content}
        </a>
      );
    }
    return (
      <Link href={props.href} className={classes}>
        {content}
      </Link>
    );
  }

  const buttonProps = { ...(props as ButtonAsButton) };
  delete buttonProps.href;
  delete buttonProps.children;
  delete buttonProps.variant;
  delete buttonProps.size;
  delete buttonProps.className;
  delete buttonProps.arrow;
  return (
    <button className={classes} {...buttonProps}>
      {content}
    </button>
  );
}

function childrenToText(children: ReactNode): string | null {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (
    Array.isArray(children) &&
    children.every(
      (child) => typeof child === "string" || typeof child === "number",
    )
  ) {
    return children.join("");
  }
  return null;
}

function stripTrailingArrow(text: string) {
  return text.replace(/\s*(↗|→)$/, "").trim();
}

function renderButtonContent(children: ReactNode, arrow: boolean) {
  const text = childrenToText(children);

  if (arrow) {
    const label = text ? stripTrailingArrow(text) : children;
    return (
      <>
        {typeof label === "string" ? <span>{label}</span> : label}
        <ButtonArrow />
      </>
    );
  }

  if (!text) return children;

  const match = text.match(/^(.*?)(?:\s*)(↗|→)$/);
  if (!match) return children;

  return (
    <>
      <span>{match[1].trim()}</span>
      <ButtonArrow />
    </>
  );
}
