"use client";

import { useRender } from "@base-ui/react/use-render";
import { tv, type VariantProps } from "tailwind-variants";
import { createPart, type PartProps } from "../../utils/createPart";

const cardVariants = tv({
  slots: {
    // The root owns the padding and the gap between parts (see the `padding` variant), so
    // any part can be omitted or reordered without leaving uneven spacing behind.
    // The radius is a component token, so a theme can round cards on their own.
    root: [
      // `group/card` lets the title follow the card's hover state.
      "group/card flex flex-col text-fg",
      // A card rendered as a link (`render={<a href />}`) moves while pressed. The component
      // token is 0px by default (no movement), and the move is instant, with no transition.
      "[&[href]]:active:translate-(--mz-card-active-translate)",
      // Rendered as a link, the text takes the hover color token while the pointer is over
      // it. It defaults to the card's own text color, so nothing changes on hover by default;
      // without it, the root's `text-fg` would beat a host's `a:hover { color }` rule.
      "[&[href]]:hover:text-[color:var(--mz-card-link-hover-color,var(--mz-color-fg-default))]",
    ],
    header: "flex flex-col gap-1.5",
    title: [
      "font-display text-lg font-semibold text-fg",
      // The title of a card rendered as a link follows the hover color too.
      "group-[[href]]/card:group-hover/card:text-[color:var(--mz-card-link-hover-color,var(--mz-color-fg-default))]",
    ],
    description: "text-sm text-fg-muted",
    body: "text-sm",
    footer: "flex flex-wrap items-center justify-end gap-2",
  },
  variants: {
    variant: {
      // The border color is a component token, so a theme can make cards stand out more
      // than the dividers inside them. It defaults to the semantic `border` color.
      // The shadow is a component token too, transparent by default; a card rendered as a
      // link swaps it for `--mz-card-active-shadow` while pressed.
      outlined: {
        root: "border-(length:--mz-border-width-default) border-(--mz-card-border-color) bg-surface shadow-(--mz-card-shadow) [&[href]]:active:shadow-(--mz-card-active-shadow)",
      },
      elevated: { root: "bg-surface-raised shadow-md" },
    },
    // The gap grows with the padding, so the spacing between parts stays in proportion.
    // `none` drops both: the card is only the surface, and its content sets the spacing.
    // The radius and the shadow are component tokens per size, so a theme can round a
    // featured card more than the others. `lg` follows `md` by default.
    size: {
      md: { root: "rounded-(--mz-card-radius)" },
      // `--mz-card-radius-lg` and `--mz-card-shadow-lg` are optional (ADR 0032): unset, they
      // fall back to the `md` tokens, resolved on the card, so a theme in a class reaches them.
      lg: { root: "rounded-[var(--mz-card-radius-lg,var(--mz-card-radius))]" },
    },
    padding: {
      none: { root: "" },
      sm: { root: "gap-3 p-4" },
      md: { root: "gap-4 p-6" },
      lg: { root: "gap-6 p-8" },
    },
  },
  compoundVariants: [
    { variant: "outlined", size: "lg", class: { root: "shadow-[shadow:var(--mz-card-shadow-lg,var(--mz-card-shadow))]" } },
  ],
  defaultVariants: {
    variant: "outlined",
    size: "md",
    padding: "md",
  },
});

const styles = cardVariants();

type CardVariant = NonNullable<VariantProps<typeof cardVariants>["variant"]>;
type CardPadding = NonNullable<VariantProps<typeof cardVariants>["padding"]>;
type CardSize = NonNullable<VariantProps<typeof cardVariants>["size"]>;

export interface CardRootProps extends PartProps<"div"> {
  /**
   * Visual style. `outlined` draws a border on the surface color; `elevated` lifts the
   * card with a shadow on the raised surface color. The outlined card has no shadow
   * unless a theme sets `--mz-card-shadow`; rendered as a link, it can also move and
   * change its shadow while pressed (`--mz-card-active-translate`,
   * `--mz-card-active-shadow`).
   * @default "outlined"
   */
  variant?: CardVariant;
  /**
   * Which radius and shadow tokens the card uses: `md` reads `--mz-card-radius` and
   * `--mz-card-shadow`, `lg` reads `--mz-card-radius-lg` and `--mz-card-shadow-lg`. Both
   * look the same until a theme sets the `lg` tokens, for example for a featured card that
   * is rounder and casts a bigger shadow than the others. It does not change the padding.
   * @default "md"
   */
  size?: CardSize;
  /**
   * Space around the content and between the parts. `none` removes both, so the card is
   * only the surface (background, border or shadow, radius): use it when the content
   * reaches the edges, like a table or a list, or when the spacing changes by screen
   * size (`padding="none" className="gap-3 p-4 md:p-6"`). The root stays a flex column,
   * so a `gap-*` class is enough to space the parts again.
   * @default "md"
   */
  padding?: CardPadding;
  /**
   * Replaces the rendered element, keeping the card's styles and props. For example,
   * `render={<article />}` or `render={<section />}` for a card that is a landmark or a
   * self-contained piece of content.
   * @default <div />
   */
  render?: PartProps<"div">["render"];
}

/** The card container. Groups related content on a surface, with a border or a shadow. */
function CardRoot({ variant, size, padding, className, render, ...props }: CardRootProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { ...props, className: cardVariants({ variant, size, padding }).root({ className }) },
  });
}

/** Props of `Card.Header`. Renders a `<div>` by default. */
export type CardHeaderProps = PartProps<"div">;

/** Groups the title and the description at the top of the card. */
const CardHeader = createPart("div", styles.header, "Card.Header");

export interface CardTitleProps extends PartProps<"h3"> {
  /**
   * Replaces the rendered element, keeping the title's styles and props. Use it to pick
   * the heading level that fits the page outline, for example `render={<h2 />}`, or
   * `render={<div />}` when the title should not be a heading.
   * @default <h3 />
   */
  render?: PartProps<"h3">["render"];
}

/**
 * The card's title. It renders an `<h3>` by default, so cards show up in the page's
 * heading outline for screen reader users. A card cannot know where it sits in that
 * outline, so set the right level with `render` (for example `render={<h2 />}` for a
 * card right under the page's `<h1>`).
 */
const CardTitle: (props: CardTitleProps) => React.ReactElement = createPart("h3", styles.title, "Card.Title");

/** Props of `Card.Description`. Renders a `<p>` by default. */
export type CardDescriptionProps = PartProps<"p">;

/** Secondary text under the title, in a muted color. */
const CardDescription = createPart("p", styles.description, "Card.Description");

/** Props of `Card.Body`. Renders a `<div>` by default. */
export type CardBodyProps = PartProps<"div">;

/** The card's main content. */
const CardBody = createPart("div", styles.body, "Card.Body");

/** Props of `Card.Footer`. Renders a `<div>` by default. */
export type CardFooterProps = PartProps<"div">;

/** The bottom row of the card, usually for actions. Its items are aligned to the end. */
const CardFooter = createPart("div", styles.footer, "Card.Footer");

/**
 * Card parts. Every part is optional and they can appear in any order; the root sets
 * the padding and the spacing between them (`padding`). The parts have no padding of
 * their own, so with `padding="none"` give the parts that need it a `className`.
 *
 * ```tsx
 * <Card.Root variant="elevated">
 *   <Card.Header>
 *     <Card.Title render={<h2 />}>Monthly report</Card.Title>
 *     <Card.Description>Sales from the last 30 days.</Card.Description>
 *   </Card.Header>
 *   <Card.Body>…</Card.Body>
 *   <Card.Footer>
 *     <Button>View details</Button>
 *   </Card.Footer>
 * </Card.Root>
 * ```
 */
export const Card = {
  Root: CardRoot,
  Header: CardHeader,
  Title: CardTitle,
  Description: CardDescription,
  Body: CardBody,
  Footer: CardFooter,
};
