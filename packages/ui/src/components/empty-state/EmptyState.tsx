"use client";

import { useRender } from "@base-ui/react/use-render";
import { tv, type VariantProps } from "tailwind-variants";
import { createPart, type PartProps } from "../../utils/createPart";

const emptyStateVariants = tv({
  slots: {
    root: "flex flex-col rounded-[var(--mz-empty-state-radius,var(--mz-radius-lg))] bg-[color:var(--mz-empty-state-bg,transparent)] text-fg",
    media: "flex shrink-0 items-center justify-center",
    // The text block keeps a readable line length even when the root is wide.
    title: "max-w-prose font-[family-name:var(--mz-empty-state-title-font-family,inherit)] text-lg font-semibold text-fg",
    description: [
      "max-w-prose text-[length:var(--mz-empty-state-description-font-size,var(--mz-font-size-sm))] leading-[var(--mz-empty-state-description-line-height,var(--mz-font-line-height-sm))]",
      "text-[color:var(--mz-empty-state-description-color,var(--mz-color-fg-muted))]",
    ],
    // Follows the root's alignment (data-align), since it is a part of its own.
    actions: "flex flex-wrap items-center justify-center gap-2 in-data-[align=start]:justify-start",
  },
  variants: {
    variant: {
      // No frame: the empty state blends into the area it fills.
      plain: { root: "" },
      // A dashed border marks the area as a placeholder, like an empty list or drop zone.
      dashed: { root: "border-(length:--mz-border-width-default) border-dashed border-[color:var(--mz-empty-state-border-color,var(--mz-color-border-strong))]" },
    },
    align: {
      // Centered: the empty state fills a large area, such as a page or a whole list.
      center: { root: "items-center text-center" },
      // Aligned to the start, like the content around it, such as a section of a form.
      start: { root: "items-start text-start" },
    },
    density: {
      // Room around the content, for an empty page or list.
      default: { root: "gap-4 px-6 py-10" },
      // Tight, for a small area inside a form or a card.
      compact: { root: "gap-2 p-[var(--mz-empty-state-padding-compact,--spacing(3))]" },
    },
  },
  defaultVariants: {
    variant: "plain",
    align: "center",
    density: "default",
  },
});

const mediaVariants = tv({
  variants: {
    variant: {
      // A round, muted badge around the icon. Any icon library works: every <svg>
      // inside gets the same size.
      icon: "size-12 rounded-full bg-muted text-fg-muted [&_svg]:pointer-events-none [&_svg]:size-6 [&_svg]:shrink-0",
      // The illustration keeps its own size and colors.
      illustration: "",
    },
  },
  defaultVariants: {
    variant: "icon",
  },
});

const styles = emptyStateVariants();

type EmptyStateVariant = NonNullable<VariantProps<typeof emptyStateVariants>["variant"]>;
type EmptyStateAlign = NonNullable<VariantProps<typeof emptyStateVariants>["align"]>;
type EmptyStateDensity = NonNullable<VariantProps<typeof emptyStateVariants>["density"]>;
type EmptyStateMediaVariant = NonNullable<VariantProps<typeof mediaVariants>["variant"]>;

export interface EmptyStateRootProps extends PartProps<"div"> {
  /**
   * Visual style. `plain` has no frame; `dashed` draws a dashed border around the
   * content, to mark the area of a list or a drop zone that has nothing in it yet.
   * @default "plain"
   */
  variant?: EmptyStateVariant;
  /**
   * How the content lines up. `center` centers it, for an empty page or a whole list;
   * `start` aligns it to the start, like the content around it.
   * @default "center"
   */
  align?: EmptyStateAlign;
  /**
   * How much room there is around and between the parts. `compact` is for a small area,
   * such as a section of a form or a card; its padding comes from
   * `--mz-empty-state-padding-compact`.
   * @default "default"
   */
  density?: EmptyStateDensity;
  /**
   * Replaces the rendered element, keeping the empty state's styles and props. For
   * example, `render={<section />}`.
   * @default <div />
   */
  render?: PartProps<"div">["render"];
}

/**
 * The empty state container. It stands in for content that does not exist yet, such as
 * a list with no items or a search with no results.
 *
 * It is not a live region. When it replaces content after a user action (a search or a
 * filter), consider announcing the change, for example by giving it `role="status"`.
 */
function EmptyStateRoot({ variant, align = "center", density, className, render, ...props }: EmptyStateRootProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: {
      "data-align": align,
      ...props,
      className: emptyStateVariants({ variant, align, density }).root({ className }),
    },
  });
}

export interface EmptyStateMediaProps extends PartProps<"div"> {
  /**
   * How the content is framed. `icon` puts an icon in a round, muted badge and sizes
   * it; `illustration` shows an image or an `<svg>` as it is.
   * @default "icon"
   */
  variant?: EmptyStateMediaVariant;
}

/**
 * The icon or illustration at the top. It is decorative, so it is hidden from screen
 * readers (`aria-hidden`). When the image carries meaning, pass `aria-hidden={false}` and
 * give the image a text alternative (`alt` on an `<img>`).
 */
function EmptyStateMedia({ variant, className, render, ...props }: EmptyStateMediaProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: {
      "aria-hidden": true,
      ...props,
      className: styles.media({ className: mediaVariants({ variant, className }) }),
    },
  });
}

export interface EmptyStateTitleProps extends PartProps<"h3"> {
  /**
   * Replaces the rendered element, keeping the title's styles and props. Use it to pick
   * the heading level that fits the page outline, for example `render={<h2 />}`, or
   * `render={<p />}` when the title should not be a heading.
   * @default <h3 />
   */
  render?: PartProps<"h3">["render"];
}

/**
 * A short sentence that says what is missing, such as "No products found". It renders
 * an `<h3>` by default; set the level that fits the page outline with `render`.
 */
const EmptyStateTitle: (props: EmptyStateTitleProps) => React.ReactElement = createPart(
  "h3",
  styles.title,
  "EmptyState.Title",
);

/** Props of `EmptyState.Description`. Renders a `<p>` by default. */
export type EmptyStateDescriptionProps = PartProps<"p">;

/** Explains why it is empty or what to do next, in a muted color. */
const EmptyStateDescription = createPart("p", styles.description, "EmptyState.Description");

/** Props of `EmptyState.Actions`. Renders a `<div>` by default. */
export type EmptyStateActionsProps = PartProps<"div">;

/**
 * Holds what the user can do about it, such as a `Button` that clears the filters or
 * creates the first item. They stay in the normal Tab order.
 */
const EmptyStateActions = createPart("div", styles.actions, "EmptyState.Actions");

/**
 * Empty state parts. Every part is optional.
 *
 * ```tsx
 * <EmptyState.Root variant="dashed">
 *   <EmptyState.Media>
 *     <SearchX />
 *   </EmptyState.Media>
 *   <EmptyState.Title>No products found</EmptyState.Title>
 *   <EmptyState.Description>Try another search or clear the filters.</EmptyState.Description>
 *   <EmptyState.Actions>
 *     <Button variant="secondary">Clear search and filters</Button>
 *   </EmptyState.Actions>
 * </EmptyState.Root>
 * ```
 */
export const EmptyState = {
  Root: EmptyStateRoot,
  Media: EmptyStateMedia,
  Title: EmptyStateTitle,
  Description: EmptyStateDescription,
  Actions: EmptyStateActions,
};
