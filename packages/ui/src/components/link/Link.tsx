"use client";

import { useRender } from "@base-ui/react/use-render";
import { ExternalLink } from "lucide-react";
import { tv, type VariantProps } from "tailwind-variants";
import { buttonVariants } from "../button/Button";

const linkVariants = tv({
  slots: {
    root: [
      "cursor-pointer",
      // `outline-none` also resets Tailwind's outline style, so focus sets it back to solid.
      "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-border-focus",
    ],
    // In the button-styled variant, Button's own classes size the icon.
    externalIcon: "inline-block size-4 shrink-0 align-text-bottom",
  },
  variants: {
    variant: {
      inline: {
        root: "rounded-sm text-primary-text underline underline-offset-2 hover:decoration-2",
        externalIcon: "ms-0.5",
      },
      standalone: {
        root: "inline-flex items-center gap-1 rounded-sm font-medium text-primary-text no-underline underline-offset-2 hover:underline",
      },
      // The rest of the classes come from `buttonVariants`.
      button: { root: "no-underline" },
    },
  },
  defaultVariants: {
    variant: "inline",
  },
});

type ButtonVariantProps = VariantProps<typeof buttonVariants>;

export interface LinkProps extends Omit<useRender.ComponentProps<"a">, "className"> {
  /**
   * Visual style:
   * - `inline`: inside running text, underlined so it is not told apart by color alone.
   * - `standalone`: on its own (a "see all" link, a footer link), underlined on hover.
   * - `button`: looks like a Button (see `buttonVariant` and `size`), but is still a link.
   *   Use it for navigation that should look like a call to action; for actions, use Button.
   * @default "inline"
   */
  variant?: VariantProps<typeof linkVariants>["variant"];
  /**
   * Button style used when `variant="button"`. Same values as Button's `variant`.
   * Ignored by the other variants.
   * @default "primary"
   */
  buttonVariant?: ButtonVariantProps["variant"];
  /**
   * Button size used when `variant="button"`. Same values as Button's `size`.
   * Ignored by the other variants.
   * @default "md"
   */
  size?: ButtonVariantProps["size"];
  /**
   * Marks a link to another site: opens it in a new tab (`target="_blank"` with
   * `rel="noopener noreferrer"`), shows an icon after the text and appends
   * `externalLabel` for screen readers. Explicit `target` and `rel` props win.
   * @default false
   */
  external?: boolean;
  /**
   * Text read by screen readers after the link text when `external`, so users know a new
   * tab will open. Override it to localize the text.
   * @default "(opens in a new tab)"
   */
  externalLabel?: string;
  /** Extra classes, merged with the variant classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Navigates to another page or place. Always exposes link semantics (`role="link"`),
 * in every variant and when `render` swaps the element (for example, for a framework's
 * link component: `<Link render={<NextLink href="/docs" />}>Docs</Link>`).
 */
export function Link({
  variant = "inline",
  buttonVariant,
  size,
  external = false,
  externalLabel = "(opens in a new tab)",
  className,
  render,
  ref,
  children,
  ...props
}: LinkProps) {
  const styles = linkVariants({ variant });
  const isButton = variant === "button";
  const button = buttonVariants({ variant: buttonVariant, size });

  const content = external ? (
    <>
      {children}
      <ExternalLink className={styles.externalIcon()} aria-hidden="true" />
      <span className="sr-only"> {externalLabel}</span>
    </>
  ) : (
    children
  );

  return useRender({
    defaultTagName: "a",
    render,
    ref,
    props: {
      ...(external && { target: "_blank", rel: "noopener noreferrer" }),
      ...props,
      className: isButton
        ? button.root({ className: [styles.root(), className] })
        : styles.root({ className }),
      children: isButton ? <span className={button.content()}>{content}</span> : content,
    },
  });
}
