"use client";

import { useRender } from "@base-ui/react/use-render";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type RefObject,
} from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { focusRing } from "../control/focusRing";
import { type PartProps } from "../../utils/createPart";

const tableVariants = tv({
  slots: {
    // The container scrolls when the table is wider than the space it has. It is the
    // element that takes keyboard focus in that case, so it carries the focus ring. Its
    // radius, border and shadow are component tokens (no border and no shadow by default).
    container: [
      "w-full overflow-x-auto rounded-[var(--mz-table-radius,var(--mz-radius-md))] bg-surface",
      "border-(length:--mz-table-border-width) border-[color:var(--mz-table-border-color,var(--mz-color-border-default))] shadow-(--mz-table-shadow)",
      focusRing,
    ],
    // `border-separate` keeps the borders on the cells, so they move with a sticky
    // first column (collapsed borders stay behind when the cell sticks).
    // The text size and line height are optional component tokens, falling back to the
    // small text (what `text-sm` gave).
    table:
      "w-full border-separate border-spacing-0 text-[length:var(--mz-table-font-size,var(--mz-font-size-sm))] leading-[var(--mz-table-line-height,var(--mz-font-line-height-sm))] text-fg",
    caption: "caption-top pb-3 text-start text-sm text-fg-muted",
    // The header background goes on the `<thead>`, so a background on a header row
    // (`className` on `Table.Row`) still paints over it.
    header: "bg-[color:var(--mz-table-header-bg,var(--mz-color-bg-surface))]",
    body: "",
    footer: "",
    row: "group/row",
    headerCell: "font-medium",
    cell: "",
  },
  variants: {
    // The padding of each density comes from optional component tokens, falling back to
    // the grid units it always had, so a theme can adjust a density without a new one.
    density: {
      default: {
        headerCell:
          "px-[var(--mz-table-cell-padding-x-default,--spacing(4))] py-[var(--mz-table-header-cell-padding-y-default,--spacing(3))]",
        cell: "px-[var(--mz-table-cell-padding-x-default,--spacing(4))] py-[var(--mz-table-cell-padding-y-default,--spacing(3))]",
      },
      comfortable: {
        headerCell:
          "px-[var(--mz-table-cell-padding-x-comfortable,--spacing(3))] py-[var(--mz-table-header-cell-padding-y-comfortable,--spacing(2.5))]",
        cell: "px-[var(--mz-table-cell-padding-x-comfortable,--spacing(3))] py-[var(--mz-table-cell-padding-y-comfortable,--spacing(2))]",
      },
      compact: {
        headerCell:
          "px-[var(--mz-table-cell-padding-x-compact,--spacing(3))] py-[var(--mz-table-header-cell-padding-y-compact,--spacing(1.5))]",
        cell: "px-[var(--mz-table-cell-padding-x-compact,--spacing(3))] py-[var(--mz-table-cell-padding-y-compact,--spacing(1.5))]",
      },
    },
    section: {
      head: {
        headerCell:
          "border-b-[length:var(--mz-table-header-border-width,var(--mz-border-width-divider))] border-[color:var(--mz-table-header-border-color,var(--mz-color-border-default))] align-bottom font-[number:var(--mz-table-header-font-weight,var(--mz-font-weight-medium))] text-[color:var(--mz-table-header-fg,var(--mz-color-fg-muted))]",
        cell: "border-b-[length:var(--mz-table-header-border-width,var(--mz-border-width-divider))] border-[color:var(--mz-table-header-border-color,var(--mz-color-border-default))] align-bottom text-[color:var(--mz-table-header-fg,var(--mz-color-fg-muted))]",
      },
      body: {
        // A divider under every body row except the last one.
        headerCell:
          "border-b-(length:--mz-border-width-divider) border-[color:var(--mz-table-divider-color,var(--mz-color-border-default))] align-top text-fg [tr:last-child>&]:border-b-0",
        cell: "border-b-(length:--mz-border-width-divider) border-[color:var(--mz-table-divider-color,var(--mz-color-border-default))] align-top [tr:last-child>&]:border-b-0",
      },
      foot: {
        headerCell: "border-t-(length:--mz-border-width-divider) border-[color:var(--mz-table-divider-color,var(--mz-color-border-default))] align-top text-fg",
        cell: "border-t-(length:--mz-border-width-divider) border-[color:var(--mz-table-divider-color,var(--mz-color-border-default))] align-top font-medium",
      },
    },
    // Declared after `section`, so it replaces the section's alignment (bottom in the
    // header, top elsewhere) when set.
    verticalAlign: {
      top: { headerCell: "align-top", cell: "align-top" },
      middle: { headerCell: "align-middle", cell: "align-middle" },
      bottom: { headerCell: "align-bottom", cell: "align-bottom" },
    },
    align: {
      start: { headerCell: "text-start", cell: "text-start" },
      center: { headerCell: "text-center", cell: "text-center" },
      end: { headerCell: "text-end", cell: "text-end" },
    },
    numeric: {
      true: { headerCell: "tabular-nums", cell: "tabular-nums" },
    },
    // The first cell of every row sticks to the start edge, on the surface color, so the
    // cells scrolling under it stay hidden. In a dimmed or selected row it takes the row's
    // tint (a row is never both: `selected` wins).
    stickyFirstColumn: {
      true: {
        headerCell:
          "first:sticky first:start-0 first:bg-surface first:group-data-dimmed/row:bg-[color:var(--mz-table-row-dimmed-bg,var(--mz-color-bg-muted))] first:group-data-selected/row:bg-[color:var(--mz-table-row-selected-bg,var(--mz-color-primary-subtle))]",
        cell: "first:sticky first:start-0 first:bg-surface first:group-data-dimmed/row:bg-[color:var(--mz-table-row-dimmed-bg,var(--mz-color-bg-muted))] first:group-data-selected/row:bg-[color:var(--mz-table-row-selected-bg,var(--mz-color-primary-subtle))]",
      },
    },
    highlightOnHover: {
      true: {},
    },
    // A dimmed row is tinted to look past or inactive (an expired item, for example).
    dimmed: {
      true: {
        row: "bg-[color:var(--mz-table-row-dimmed-bg,var(--mz-color-bg-muted))]",
      },
    },
    // A selected row is tinted with the primary color. Selection belongs to the host: the
    // row only shows it (the checkbox in the row is what screen readers announce).
    selected: {
      true: {
        row: "bg-[color:var(--mz-table-row-selected-bg,var(--mz-color-primary-subtle))]",
      },
    },
  },
  compoundVariants: [
    // In the header, the sticky cell paints the header background instead of the surface.
    {
      section: "head",
      stickyFirstColumn: true,
      class: { headerCell: "first:bg-[color:var(--mz-table-header-bg,var(--mz-color-bg-surface))]", cell: "first:bg-[color:var(--mz-table-header-bg,var(--mz-color-bg-surface))]" },
    },
    { section: "body", highlightOnHover: true, class: { row: "transition-colors hover:bg-muted" } },
    // A dimmed or selected row keeps its tint under the pointer.
    { section: "body", highlightOnHover: true, dimmed: true, class: { row: "hover:bg-[color:var(--mz-table-row-dimmed-bg,var(--mz-color-bg-muted))]" } },
    { section: "body", highlightOnHover: true, selected: true, class: { row: "hover:bg-[color:var(--mz-table-row-selected-bg,var(--mz-color-primary-subtle))]" } },
    {
      // The sticky cell paints its own background, so it follows the row highlight.
      section: "body",
      highlightOnHover: true,
      stickyFirstColumn: true,
      class: {
        headerCell:
          "first:group-hover/row:bg-muted first:group-hover/row:group-data-dimmed/row:bg-[color:var(--mz-table-row-dimmed-bg,var(--mz-color-bg-muted))] first:group-hover/row:group-data-selected/row:bg-[color:var(--mz-table-row-selected-bg,var(--mz-color-primary-subtle))]",
        cell: "first:group-hover/row:bg-muted first:group-hover/row:group-data-dimmed/row:bg-[color:var(--mz-table-row-dimmed-bg,var(--mz-color-bg-muted))] first:group-hover/row:group-data-selected/row:bg-[color:var(--mz-table-row-selected-bg,var(--mz-color-primary-subtle))]",
      },
    },
  ],
  defaultVariants: {
    density: "default",
    section: "body",
    align: "start",
  },
});

const styles = tableVariants();

/** Row spacing of the table. */
export type TableDensity = NonNullable<VariantProps<typeof tableVariants>["density"]>;

/** Horizontal alignment of a cell's content. */
export type TableCellAlign = NonNullable<VariantProps<typeof tableVariants>["align"]>;

/** Vertical alignment of a cell's content. */
export type TableVerticalAlign = NonNullable<VariantProps<typeof tableVariants>["verticalAlign"]>;

type TableSection = NonNullable<VariantProps<typeof tableVariants>["section"]>;

interface TableContextValue {
  density: TableDensity;
  verticalAlign: TableVerticalAlign | undefined;
  stickyFirstColumn: boolean;
  highlightOnHover: boolean;
  setCaptionId: (id: string | undefined) => void;
}

const TableContext = createContext<TableContextValue>({
  density: "default",
  verticalAlign: undefined,
  stickyFirstColumn: false,
  highlightOnHover: true,
  setCaptionId: () => {},
});

// Cells outside any section (a bare `<tr>` in the table) behave like body cells.
const SectionContext = createContext<TableSection>("body");

/** Tracks whether the element is wider than its visible area (scrolls horizontally). */
function useHorizontalOverflow(ref: RefObject<HTMLElement | null>) {
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => setOverflows(element.scrollWidth > element.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    // The table grows when its content changes, while the container may keep its size.
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => observer.disconnect();
  }, [ref]);
  return overflows;
}

export interface TableRootProps extends Omit<ComponentProps<"table">, "className"> {
  /** Extra classes for the `<table>`, merged with the defaults (consumer wins on conflicts). */
  className?: string;
  /**
   * Extra classes for the `<div>` around the table, the element that scrolls
   * horizontally when the table is too wide.
   */
  containerClassName?: string;
  /**
   * Accessible name of the scroll area. When the table is wider than its container, the
   * container becomes a focusable region, so keyboard users can scroll it, and the
   * region needs a name. Without `label`, the region is named by `Table.Caption`. Give
   * the table one of the two.
   */
  label?: string;
  /**
   * Row spacing. `comfortable` is a little tighter than `default`, and `compact` fits
   * the most rows on screen, for dense data.
   * @default "default"
   */
  density?: TableDensity;
  /**
   * Vertical alignment of every cell. Without it, header cells sit at the bottom and
   * body and footer cells at the top. A cell's own `verticalAlign` wins.
   */
  verticalAlign?: TableVerticalAlign;
  /**
   * Keeps the first cell of every row in view while the table scrolls horizontally, on
   * the surface color. Use it when the first column names the row.
   * @default false
   */
  stickyFirstColumn?: boolean;
  /**
   * Highlights the body row under the pointer.
   * @default true
   */
  highlightOnHover?: boolean;
}

/**
 * The table: a `<table>` inside a `<div>` that scrolls horizontally when the table is
 * too wide. `ref` and native props go to the `<table>`.
 *
 * When the table overflows, the container becomes a named region (`role="region"`) that
 * takes keyboard focus, so it can be scrolled with the arrow keys. Name it with `label`
 * or with a `Table.Caption`.
 */
function TableRoot({
  className,
  containerClassName,
  label,
  density = "default",
  verticalAlign,
  stickyFirstColumn = false,
  highlightOnHover = true,
  children,
  ...props
}: TableRootProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const overflows = useHorizontalOverflow(containerRef);
  const [captionId, setCaptionId] = useState<string | undefined>(undefined);

  const context = useMemo(
    () => ({ density, verticalAlign, stickyFirstColumn, highlightOnHover, setCaptionId }),
    [density, verticalAlign, stickyFirstColumn, highlightOnHover],
  );

  // Only a scrolling container needs to be reachable: otherwise it would be an empty tab stop.
  const regionProps = overflows
    ? {
        role: "region",
        tabIndex: 0,
        "aria-label": label,
        "aria-labelledby": label === undefined ? captionId : undefined,
      }
    : {};

  return (
    <TableContext.Provider value={context}>
      <div ref={containerRef} {...regionProps} className={styles.container({ className: containerClassName })}>
        <table {...props} className={styles.table({ className })}>
          {children}
        </table>
      </div>
    </TableContext.Provider>
  );
}

/** Props of `Table.Caption`. Renders a `<caption>` by default. */
export type TableCaptionProps = PartProps<"caption">;

/**
 * The table's title, shown above it. Screen readers announce it with the table, and it
 * names the scroll region when the table overflows (unless `Table.Root` has a `label`).
 */
function TableCaption({ id: idProp, className, render, ...props }: TableCaptionProps) {
  const { setCaptionId } = useContext(TableContext);
  const fallbackId = useId();
  const id = idProp ?? fallbackId;
  useEffect(() => {
    setCaptionId(id);
    return () => setCaptionId(undefined);
  }, [id, setCaptionId]);
  return useRender({
    render,
    defaultTagName: "caption",
    props: { ...props, id, className: styles.caption({ className }) },
  });
}

function createSection<Element extends "thead" | "tbody" | "tfoot">(
  tagName: Element,
  section: TableSection,
  displayName: string,
) {
  const classes = { thead: styles.header, tbody: styles.body, tfoot: styles.footer }[tagName];
  function Section({ className, render, ...props }: PartProps<Element>) {
    const element = useRender({ render, defaultTagName: tagName, props: { ...props, className: classes({ className }) } });
    return <SectionContext.Provider value={section}>{element}</SectionContext.Provider>;
  }
  Section.displayName = displayName;
  return Section;
}

/** Props of `Table.Header`. Renders a `<thead>` by default. */
export type TableHeaderProps = PartProps<"thead">;

/** The group of header rows. Its cells are column headers, in a muted color. */
const TableHeader = createSection("thead", "head", "Table.Header");

/** Props of `Table.Body`. Renders a `<tbody>` by default. */
export type TableBodyProps = PartProps<"tbody">;

/** The group of data rows, with a divider between rows. */
const TableBody = createSection("tbody", "body", "Table.Body");

/** Props of `Table.Footer`. Renders a `<tfoot>` by default. */
export type TableFooterProps = PartProps<"tfoot">;

/** The group of summary rows (totals, for example), under a divider. */
const TableFooter = createSection("tfoot", "foot", "Table.Footer");

/** Props of `Table.Row`. Renders a `<tr>` by default. */
export interface TableRowProps extends PartProps<"tr"> {
  /**
   * Shows the row as selected, tinted with `--mz-table-row-selected-bg` (the primary
   * color by default), and sets `data-selected` on the `<tr>`. The table keeps no
   * selection state: the host tracks it, usually with a `Checkbox` in the first cell,
   * which is what screen readers announce as checked.
   * @default false
   */
  selected?: boolean;
  /**
   * Shows the row as past or inactive (an expired item, for example), tinted with
   * `--mz-table-row-dimmed-bg`, and sets `data-dimmed` on the `<tr>`. The tint is only
   * visual: say it in the row's content too (a status cell), for screen readers. A row
   * that is also `selected` shows the selected tint.
   * @default false
   */
  dimmed?: boolean;
}

/** A row of cells. Body rows are highlighted under the pointer, unless `Table.Root` turns it off. */
function TableRow({ selected = false, dimmed = false, className, render, ...props }: TableRowProps) {
  const { highlightOnHover } = useContext(TableContext);
  const section = useContext(SectionContext);
  // Selection wins over the dimmed tint, so a row never carries both.
  const isDimmed = dimmed && !selected;
  return useRender({
    render,
    defaultTagName: "tr",
    props: {
      "data-selected": selected ? "" : undefined,
      "data-dimmed": isDimmed ? "" : undefined,
      ...props,
      className: tableVariants({
        section,
        highlightOnHover,
        selected: selected || undefined,
        dimmed: isDimmed || undefined,
      }).row({ className }),
    },
  });
}

interface CellOptions {
  /**
   * Horizontal alignment of the content. Use `end` for numbers.
   * @default "start", or "end" when `numeric` is set
   */
  align?: TableCellAlign;
  /**
   * Marks a numeric cell: the digits get the same width (`tabular-nums`), so they line
   * up across rows, and the content is aligned to the end.
   * @default false
   */
  numeric?: boolean;
  /**
   * Vertical alignment of the content.
   * @default the `verticalAlign` of `Table.Root`, or bottom in the header and top elsewhere
   */
  verticalAlign?: TableVerticalAlign;
}

function useCellClasses(
  slot: "cell" | "headerCell",
  { align, numeric, verticalAlign }: CellOptions,
  className?: string,
) {
  const { density, verticalAlign: tableVerticalAlign, stickyFirstColumn, highlightOnHover } = useContext(TableContext);
  const section = useContext(SectionContext);
  const variants = tableVariants({
    density,
    section,
    stickyFirstColumn,
    highlightOnHover,
    numeric: numeric || undefined,
    verticalAlign: verticalAlign ?? tableVerticalAlign,
    align: align ?? (numeric ? "end" : "start"),
  });
  return { section, className: variants[slot]({ className }) };
}

export interface TableHeaderCellProps extends Omit<PartProps<"th">, "align">, CellOptions {}

/**
 * A header cell (`<th>`). In `Table.Header` it heads a column (`scope="col"`); in
 * `Table.Body` it heads its row (`scope="row"`), for a first column that names the row.
 * Pass `scope` to change it.
 */
function TableHeaderCell({ align, numeric, verticalAlign, className, render, ...props }: TableHeaderCellProps) {
  const classes = useCellClasses("headerCell", { align, numeric, verticalAlign }, className);
  return useRender({
    render,
    defaultTagName: "th",
    props: { scope: classes.section === "body" ? "row" : "col", ...props, className: classes.className },
  });
}

export interface TableCellProps extends Omit<PartProps<"td">, "align">, CellOptions {}

/**
 * A data cell (`<td>`). Accepts `className` and `style`, so the host can paint each
 * cell, for example a heatmap with `style={{ backgroundColor: … }}`.
 */
function TableCell({ align, numeric, verticalAlign, className, render, ...props }: TableCellProps) {
  const classes = useCellClasses("cell", { align, numeric, verticalAlign }, className);
  return useRender({ render, defaultTagName: "td", props: { ...props, className: classes.className } });
}

/**
 * Table parts. Shows data in rows and columns, with native table semantics. The table
 * has no state of its own: sorting, pagination and selection belong to the host, which
 * renders the rows it wants.
 *
 * ```tsx
 * <Table.Root>
 *   <Table.Caption>Monthly sales</Table.Caption>
 *   <Table.Header>
 *     <Table.Row>
 *       <Table.HeaderCell>Month</Table.HeaderCell>
 *       <Table.HeaderCell numeric>Revenue</Table.HeaderCell>
 *     </Table.Row>
 *   </Table.Header>
 *   <Table.Body>
 *     <Table.Row>
 *       <Table.HeaderCell>January</Table.HeaderCell>
 *       <Table.Cell numeric>$1,200</Table.Cell>
 *     </Table.Row>
 *   </Table.Body>
 * </Table.Root>
 * ```
 */
export const Table = {
  Root: TableRoot,
  Caption: TableCaption,
  Header: TableHeader,
  Body: TableBody,
  Footer: TableFooter,
  Row: TableRow,
  HeaderCell: TableHeaderCell,
  Cell: TableCell,
};
