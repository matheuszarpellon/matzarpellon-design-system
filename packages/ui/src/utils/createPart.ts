import { useRender } from "@base-ui/react/use-render";

type IntrinsicElement = keyof React.JSX.IntrinsicElements;

/** Props of a part made with `createPart`. */
export type PartProps<Element extends IntrinsicElement> = Omit<useRender.ComponentProps<Element>, "className"> & {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
  /**
   * Replaces the rendered element, keeping the part's styles and props. Each part
   * documents its default element.
   */
  render?: useRender.ComponentProps<Element>["render"];
};

/**
 * Builds a plain part of a compound component (such as `Card.Header` or
 * `Dialog.Footer`): an element that takes `render`, merges `className` with the part's
 * classes (consumer wins) and passes `ref` and native props through.
 *
 * @param defaultTagName The element rendered when there is no `render` prop.
 * @param classes The part's classes, usually a tailwind-variants slot.
 * @param displayName The name shown in React DevTools, such as `"Card.Header"`.
 */
export function createPart<Element extends IntrinsicElement>(
  defaultTagName: Element,
  classes: (options: { className?: string }) => string,
  displayName: string,
) {
  function Part({ className, render, ...props }: PartProps<Element>) {
    return useRender({ render, defaultTagName, props: { ...props, className: classes({ className }) } });
  }
  Part.displayName = displayName;
  return Part;
}
