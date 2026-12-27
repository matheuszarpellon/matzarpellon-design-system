"use client";

import { useRender } from "@base-ui/react/use-render";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type MouseEvent,
  type ReactNode,
} from "react";
import { tv } from "tailwind-variants";
import { createPart, type PartProps } from "../../utils/createPart";
import { focusRing } from "../control/focusRing";

const errorSummaryVariants = tv({
  slots: {
    root: [
      "flex flex-col gap-[var(--mz-error-summary-gap,--spacing(3))] rounded-[var(--mz-error-summary-radius,var(--mz-radius-md))] border-(length:--mz-border-width-default) border-border-danger bg-surface text-fg",
      "px-[var(--mz-error-summary-padding-x,--spacing(4))] py-[var(--mz-error-summary-padding-y,--spacing(4))] text-[length:var(--mz-error-summary-font-size,var(--mz-font-size-sm))] leading-[var(--mz-error-summary-line-height,var(--mz-font-line-height-sm))]",
      focusRing,
    ],
    title: [
      "text-[length:var(--mz-error-summary-title-font-size,var(--mz-font-size-base))] leading-[var(--mz-error-summary-title-line-height,var(--mz-font-line-height-base))]",
      "font-[number:var(--mz-error-summary-title-font-weight,var(--mz-font-weight-semibold))] text-[color:var(--mz-error-summary-title-color,var(--mz-color-fg-default))]",
    ],
    // Only with an icon: the icon sits before the text, centered on its first line.
    titleWithIcon: "flex items-start gap-2",
    // Any icon library works: every <svg> inside gets the same size.
    titleIcon: "inline-flex h-lh shrink-0 items-center [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0",
    description: "text-fg",
    list: "flex flex-col gap-1",
    item: "",
    link: [
      "cursor-pointer rounded-sm font-[number:var(--mz-error-summary-link-font-weight,var(--mz-font-weight-medium))] text-[color:var(--mz-error-summary-link-color,var(--mz-color-danger-text))] underline underline-offset-2 hover:decoration-2",
      focusRing,
    ],
  },
  variants: {
    listVariant: {
      // A bullet before each error, in the danger color.
      bulleted: { list: "list-disc ps-5 marker:text-danger-text" },
      // No bullets and no indent: the links stand on their own.
      plain: { list: "list-none ps-0" },
    },
  },
  defaultVariants: {
    listVariant: "bulleted",
  },
});

const styles = errorSummaryVariants();

interface ErrorSummaryContextValue {
  /** The id the title takes when it has none of its own. */
  defaultTitleId: string;
  /** Called by the title with its id, so the root can be labelled by it. */
  setTitleId: (id: string | undefined) => void;
}

const ErrorSummaryContext = createContext<ErrorSummaryContextValue | null>(null);

function useErrorSummaryContext(part: string): ErrorSummaryContextValue {
  const context = useContext(ErrorSummaryContext);
  if (!context) {
    throw new Error(`MatZarpellon: <${part}> must be placed inside <ErrorSummary.Root>.`);
  }
  return context;
}

export interface ErrorSummaryRootProps extends PartProps<"div"> {
  /**
   * Whether the summary takes the focus when it appears. Screen readers then read its
   * title, and keyboard users continue from it to the links. Leave it on when the summary
   * appears after a failed submit; turn it off only when something else moves the focus.
   *
   * The focus moves once, when the summary mounts. To move it again after another failed
   * submit, remount the summary with a new `key` (for example the submit count), or call
   * `focus()` on its `ref`.
   * @default true
   */
  focusOnMount?: boolean;
  /**
   * Replaces the rendered element, keeping the summary's styles and props.
   * @default <div />
   */
  render?: PartProps<"div">["render"];
}

/**
 * The summary of a form's errors, shown at the top of the form after a submit fails,
 * with a link to each field that has an error. Render it only while there are errors.
 *
 * When it appears it takes the focus (`focusOnMount`), as the GOV.UK Design System does:
 * the focus brings keyboard and screen reader users to the same place, and the screen
 * reader reads the summary's title (the summary is a `group` named by it). It is not
 * `role="alert"` by default: together with the focus move, an alert would make screen
 * readers announce the summary twice. Pass `role="alert"` when the summary appears
 * without taking the focus.
 */
function ErrorSummaryRoot({ focusOnMount = true, className, render, ref, ...props }: ErrorSummaryRootProps) {
  const defaultTitleId = useId();
  const [titleId, setTitleId] = useState<string | undefined>(undefined);
  const rootRef = useRef<HTMLDivElement>(null);
  // Read once: the focus moves only when the summary appears, so later prop changes
  // never steal it from a field the user is fixing.
  const focusOnMountRef = useRef(focusOnMount);

  useEffect(() => {
    if (focusOnMountRef.current) {
      rootRef.current?.focus();
    }
  }, []);

  const element = useRender({
    render,
    defaultTagName: "div",
    ref: ref ? [rootRef, ref] : rootRef,
    props: {
      // A named group: focusing it makes screen readers read the title.
      role: "group",
      tabIndex: -1,
      "aria-labelledby": titleId,
      ...props,
      className: styles.root({ className }),
    },
  });

  return (
    <ErrorSummaryContext.Provider value={{ defaultTitleId, setTitleId }}>{element}</ErrorSummaryContext.Provider>
  );
}

export interface ErrorSummaryTitleProps extends PartProps<"h2"> {
  /**
   * Icon shown before the title, such as `<CircleAlert />` from lucide-react. Any icon
   * component works. It takes the title's color and is hidden from screen readers, so
   * the summary's name stays the title text. No icon by default.
   */
  icon?: ReactNode;
  /**
   * Replaces the rendered element, keeping the title's styles and props. Use it to pick
   * the heading level that fits the page outline, for example `render={<h3 />}`.
   * @default <h2 />
   */
  render?: PartProps<"h2">["render"];
}

/**
 * The summary's title, such as "2 required fields are missing". It names the summary for
 * screen readers. Without children it reads "There is a problem".
 */
function ErrorSummaryTitle({ id, icon, children, className, render, ...props }: ErrorSummaryTitleProps) {
  const { defaultTitleId, setTitleId } = useErrorSummaryContext("ErrorSummary.Title");
  const titleId = id ?? defaultTitleId;

  useLayoutEffect(() => {
    setTitleId(titleId);
    return () => setTitleId(undefined);
  }, [titleId, setTitleId]);

  const text = children ?? "There is a problem";
  const hasIcon = icon != null && icon !== false;

  return useRender({
    render,
    defaultTagName: "h2",
    props: {
      ...props,
      id: titleId,
      children: hasIcon ? (
        <>
          <span aria-hidden="true" className={styles.titleIcon()}>
            {icon}
          </span>
          <span>{text}</span>
        </>
      ) : (
        text
      ),
      className: styles.title({ className: hasIcon ? [styles.titleWithIcon(), className] : className }),
    },
  });
}

/** Props of `ErrorSummary.Description`. Renders a `<p>` by default. */
export type ErrorSummaryDescriptionProps = PartProps<"p">;

/** Optional text between the title and the list, such as what to do next. */
const ErrorSummaryDescription = createPart("p", styles.description, "ErrorSummary.Description");

/** Props of `ErrorSummary.List`. Renders a `<ul>` by default. */
export interface ErrorSummaryListProps extends PartProps<"ul"> {
  /**
   * How the errors are listed. `bulleted` puts a bullet in the danger color before each
   * one; `plain` shows the links on their own, without bullets or indent. Either way it
   * stays a list, so screen readers announce how many errors there are.
   * @default "bulleted"
   */
  variant?: "bulleted" | "plain";
}

/** The list of errors. Holds one `ErrorSummary.Item` per field with an error. */
function ErrorSummaryList({ variant, className, render, ...props }: ErrorSummaryListProps) {
  return useRender({
    render,
    defaultTagName: "ul",
    props: {
      // Safari drops the list semantics of a list without bullets; the explicit role keeps them.
      ...(variant === "plain" ? { role: "list" } : {}),
      ...props,
      className: errorSummaryVariants({ listVariant: variant }).list({ className }),
    },
  });
}

export interface ErrorSummaryItemProps extends Omit<ComponentPropsWithRef<"a">, "className" | "href"> {
  /**
   * The `id` of the form control with the error. The link points at it (`#id`) and, when
   * clicked, scrolls the control's label into view and moves the focus to the control,
   * without changing the URL. Inside a `Field.Root`, give the control (`Input`,
   * `Textarea`, `NativeSelect` …) this `id`.
   */
  targetId: string;
  /** Extra classes for the link, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/** The first label of a control: a `<label>` tied to it, or the element that labels it. */
function labelOf(control: HTMLElement): HTMLElement | null {
  const labels = (control as Partial<HTMLInputElement>).labels;
  if (labels && labels.length > 0) {
    return labels[0] ?? null;
  }
  const labelledBy = control.getAttribute("aria-labelledby")?.split(/\s+/)[0];
  return labelledBy ? control.ownerDocument.getElementById(labelledBy) : null;
}

/**
 * One error: a link to the field, inside a list item. Use the same text as the field's
 * `Field.Error`, so the user recognizes it next to the field.
 */
function ErrorSummaryItem({ targetId, className, onClick, ...props }: ErrorSummaryItemProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented) {
      return;
    }
    const control = event.currentTarget.ownerDocument.getElementById(targetId);
    // Without the control on the page, the browser follows the link as usual.
    if (!control) {
      return;
    }
    event.preventDefault();
    // The label (or the control) goes to the top of the view, so the user sees what the
    // field is about, not only the box.
    (labelOf(control) ?? control).scrollIntoView({ block: "start" });
    control.focus({ preventScroll: true });
  }

  return (
    <li className={styles.item()}>
      <a href={`#${targetId}`} className={styles.link({ className })} onClick={handleClick} {...props} />
    </li>
  );
}

/**
 * Error summary parts.
 *
 * ```tsx
 * {errors.length > 0 && (
 *   <ErrorSummary.Root key={submitCount}>
 *     <ErrorSummary.Title>2 required fields are missing</ErrorSummary.Title>
 *     <ErrorSummary.List>
 *       <ErrorSummary.Item targetId="name">Enter the product name</ErrorSummary.Item>
 *       <ErrorSummary.Item targetId="price">Enter the price</ErrorSummary.Item>
 *     </ErrorSummary.List>
 *   </ErrorSummary.Root>
 * )}
 * ```
 */
export const ErrorSummary = {
  Root: ErrorSummaryRoot,
  Title: ErrorSummaryTitle,
  Description: ErrorSummaryDescription,
  List: ErrorSummaryList,
  Item: ErrorSummaryItem,
};
