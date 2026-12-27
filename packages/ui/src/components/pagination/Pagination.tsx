"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { buttonVariants } from "../button/Button";

/** An entry of the page list: a page number, or a gap between page numbers. */
export type PaginationItem = number | "ellipsis";

function range(start: number, end: number) {
  return end < start ? [] : Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

/**
 * The entries to show for `page` out of `totalPages`: the first and last
 * `boundaryCount` pages, `siblingCount` pages on each side of the current one, and an
 * `"ellipsis"` for each gap. The list keeps the same length as the page moves, so the
 * controls do not jump around (`1 2 3 4 5 … 10`, `1 … 4 5 6 … 10`, `1 … 6 7 8 9 10`).
 */
export function getPaginationItems(
  page: number,
  totalPages: number,
  siblingCount = 1,
  boundaryCount = 1,
): PaginationItem[] {
  const startPages = range(1, Math.min(boundaryCount, totalPages));
  const endPages = range(Math.max(totalPages - boundaryCount + 1, boundaryCount + 1), totalPages);

  const siblingsStart = Math.max(
    Math.min(page - siblingCount, totalPages - boundaryCount - siblingCount * 2 - 1),
    boundaryCount + 2,
  );
  const siblingsEnd = Math.min(
    Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2),
    endPages.length > 0 ? endPages[0]! - 2 : totalPages - 1,
  );

  return [
    ...startPages,
    ...(siblingsStart > boundaryCount + 2
      ? (["ellipsis"] as const)
      : boundaryCount + 1 < totalPages - boundaryCount
        ? [boundaryCount + 1]
        : []),
    ...range(siblingsStart, siblingsEnd),
    ...(siblingsEnd < totalPages - boundaryCount - 1
      ? (["ellipsis"] as const)
      : totalPages - boundaryCount > boundaryCount
        ? [totalPages - boundaryCount]
        : []),
    ...endPages,
  ];
}

const paginationVariants = tv({
  slots: {
    list: "flex flex-wrap items-center gap-1",
    page: "tabular-nums",
    current: "bg-primary-subtle text-primary-text [&[href]]:hover:text-primary-text not-data-disabled:hover:bg-primary-subtle",
    ellipsis: "inline-flex items-center justify-center text-sm text-fg-muted select-none",
  },
  variants: {
    size: {
      sm: { page: "min-w-8 px-2", ellipsis: "h-8 min-w-8" },
      md: { page: "min-w-10 px-2", ellipsis: "h-10 min-w-10" },
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export interface PaginationProps
  extends Omit<ComponentPropsWithRef<"nav">, "className" | "children">,
    VariantProps<typeof paginationVariants> {
  /** The current page, starting at 1. Pagination does not keep its own state. */
  page: number;
  /** How many pages there are. */
  totalPages: number;
  /**
   * Called with the page the user picked. Used when the controls are buttons, that is
   * when there is no `getHref`.
   */
  onPageChange?: (page: number) => void;
  /**
   * Turns the controls into links: returns the URL of a page, for example
   * ``(page) => `?page=${page}` ``. Use it when each page has its own URL.
   */
  getHref?: (page: number) => string;
  /**
   * How many pages to show on each side of the current one.
   * @default 1
   */
  siblingCount?: number;
  /**
   * How many pages to always show at the start and at the end.
   * @default 1
   */
  boundaryCount?: number;
  /**
   * Accessible name of the navigation landmark. Override it to localize the text.
   * @default "Pagination"
   */
  label?: string;
  /**
   * Text of the control that goes to the previous page. Override it to localize the text.
   * @default "Previous"
   */
  previousLabel?: ReactNode;
  /**
   * Text of the control that goes to the next page. Override it to localize the text.
   * @default "Next"
   */
  nextLabel?: ReactNode;
  /**
   * The accessible name of a page control. Override it to localize the text.
   * @default (page) => `Page ${page}`
   */
  getPageLabel?: (page: number) => string;
  /**
   * Height of the controls, aligned with the Button sizes.
   * @default "md"
   */
  size?: VariantProps<typeof paginationVariants>["size"];
  /** Extra classes for the `<nav>`, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

interface ControlProps {
  targetPage: number;
  disabled?: boolean;
  current?: boolean;
  label?: string;
  className: string;
  children: ReactNode;
}

/**
 * Moves between the pages of a long list. A `<nav>` landmark named by `label`, with
 * previous and next controls and the page numbers, gaps shown as "…". The current page
 * is marked `aria-current="page"`. The controls are buttons that call `onPageChange`,
 * or links when `getHref` is given. `ref` and native props go to the `<nav>`.
 */
export function Pagination({
  page,
  totalPages,
  onPageChange,
  getHref,
  siblingCount = 1,
  boundaryCount = 1,
  label = "Pagination",
  previousLabel = "Previous",
  nextLabel = "Next",
  getPageLabel = (target) => `Page ${target}`,
  size,
  className,
  ...props
}: PaginationProps) {
  const styles = paginationVariants({ size });
  const items = getPaginationItems(page, totalPages, siblingCount, boundaryCount);

  // A plain function, not a component: an inner component would remount on every
  // render and drop the focus of the control the user just pressed.
  function control({ targetPage, disabled = false, current = false, label: controlLabel, className: controlClass, children }: ControlProps) {
    const common = {
      "aria-label": controlLabel,
      "aria-current": current ? ("page" as const) : undefined,
      "data-disabled": disabled ? "" : undefined,
      className: controlClass,
    };
    if (getHref != null) {
      // A link to nowhere is not a link: a disabled control drops its `href`.
      return disabled ? (
        <a {...common} aria-disabled="true">
          {children}
        </a>
      ) : (
        <a {...common} href={getHref(targetPage)}>
          {children}
        </a>
      );
    }
    return (
      <button {...common} type="button" disabled={disabled} onClick={() => onPageChange?.(targetPage)}>
        {children}
      </button>
    );
  }

  const button = (extra?: string) => buttonVariants({ variant: "ghost", size }).root({ className: extra });

  return (
    <nav aria-label={label} {...props} className={className}>
      <ul className={styles.list()}>
        <li>
          {control({
            targetPage: page - 1,
            disabled: page <= 1,
            className: button("ps-2"),
            children: (
              <>
                <ChevronLeft aria-hidden="true" />
                {previousLabel}
              </>
            ),
          })}
        </li>
        {items.map((item, index) =>
          item === "ellipsis" ? (
            <li key={`ellipsis-${index}`} aria-hidden="true" className={styles.ellipsis()}>
              …
            </li>
          ) : (
            <li key={item}>
              {control({
                targetPage: item,
                current: item === page,
                label: getPageLabel(item),
                className: button([styles.page(), item === page ? styles.current() : ""].join(" ")),
                children: item,
              })}
            </li>
          ),
        )}
        <li>
          {control({
            targetPage: page + 1,
            disabled: page >= totalPages,
            className: button("pe-2"),
            children: (
              <>
                {nextLabel}
                <ChevronRight aria-hidden="true" />
              </>
            ),
          })}
        </li>
      </ul>
    </nav>
  );
}
