"use client";

import { useRender } from "@base-ui/react/use-render";
import { tv, type VariantProps } from "tailwind-variants";

const cardVariants = tv({
  slots: {
    // The root owns the padding and the gap between parts, so any part can be
    // omitted or reordered without leaving uneven spacing behind.
    root: "flex flex-col gap-4 rounded-lg p-6 text-fg",
    header: "flex flex-col gap-1.5",
    title: "text-lg font-semibold text-fg",
    description: "text-sm text-fg-muted",
    body: "text-sm",
    footer: "flex flex-wrap items-center justify-end gap-2",
  },
  variants: {
    variant: {
      outlined: { root: "border border-border bg-surface" },
      elevated: { root: "bg-surface-raised shadow-md" },
    },
  },
  defaultVariants: {
    variant: "outlined",
  },
});

const styles = cardVariants();

type CardVariant = NonNullable<VariantProps<typeof cardVariants>["variant"]>;

type PartProps<Element extends keyof React.JSX.IntrinsicElements> = Omit<
  useRender.ComponentProps<Element>,
  "className"
> & {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
};

export interface CardRootProps extends PartProps<"div"> {
  /**
   * Visual style. `outlined` draws a border on the surface color; `elevated` lifts the
   * card with a shadow on the raised surface color.
   * @default "outlined"
   */
  variant?: CardVariant;
  /**
   * Replaces the rendered element, keeping the card's styles and props. For example,
   * `render={<article />}` or `render={<section />}` for a card that is a landmark or a
   * self-contained piece of content.
   * @default <div />
   */
  render?: PartProps<"div">["render"];
}

/** The card container. Groups related content on a surface, with a border or a shadow. */
function CardRoot({ variant, className, render, ...props }: CardRootProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { ...props, className: cardVariants({ variant }).root({ className }) },
  });
}

export interface CardHeaderProps extends PartProps<"div"> {
  /**
   * Replaces the rendered element, keeping the part's styles and props.
   * @default <div />
   */
  render?: PartProps<"div">["render"];
}

/** Groups the title and the description at the top of the card. */
function CardHeader({ className, render, ...props }: CardHeaderProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { ...props, className: styles.header({ className }) },
  });
}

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
function CardTitle({ className, render, ...props }: CardTitleProps) {
  return useRender({
    render,
    defaultTagName: "h3",
    props: { ...props, className: styles.title({ className }) },
  });
}

export interface CardDescriptionProps extends PartProps<"p"> {
  /**
   * Replaces the rendered element, keeping the part's styles and props.
   * @default <p />
   */
  render?: PartProps<"p">["render"];
}

/** Secondary text under the title, in a muted color. */
function CardDescription({ className, render, ...props }: CardDescriptionProps) {
  return useRender({
    render,
    defaultTagName: "p",
    props: { ...props, className: styles.description({ className }) },
  });
}

export interface CardBodyProps extends PartProps<"div"> {
  /**
   * Replaces the rendered element, keeping the part's styles and props.
   * @default <div />
   */
  render?: PartProps<"div">["render"];
}

/** The card's main content. */
function CardBody({ className, render, ...props }: CardBodyProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { ...props, className: styles.body({ className }) },
  });
}

export interface CardFooterProps extends PartProps<"div"> {
  /**
   * Replaces the rendered element, keeping the part's styles and props.
   * @default <div />
   */
  render?: PartProps<"div">["render"];
}

/** The bottom row of the card, usually for actions. Its items are aligned to the end. */
function CardFooter({ className, render, ...props }: CardFooterProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { ...props, className: styles.footer({ className }) },
  });
}

/**
 * Card parts. Every part is optional and they can appear in any order; the root sets
 * the padding and the spacing between them.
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
