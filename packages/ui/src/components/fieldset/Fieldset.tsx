"use client";

import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { useRender } from "@base-ui/react/use-render";
import { createContext, useContext, useId, useLayoutEffect, useState } from "react";
import { tv } from "tailwind-variants";

const fieldsetVariants = tv({
  slots: {
    root: "m-0 flex min-w-0 flex-col gap-4 border-0 p-0",
    legend: "p-0 text-sm font-semibold text-fg data-disabled:opacity-50",
    description: "-mt-2 text-sm text-fg-muted",
  },
});

const styles = fieldsetVariants();

/** Lets `Fieldset.Description` register its `id` so the fieldset can point to it. */
const FieldsetDescriptionContext = createContext<(id: string | undefined) => void>(() => {});

export interface FieldsetRootProps extends Omit<BaseFieldset.Root.Props, "className"> {
  /**
   * Whether every control inside ignores user interaction. Disables native controls (such
   * as `Input`) and every `Field.Root` inside, which passes it to its control.
   * @default false
   */
  disabled?: boolean;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Groups related controls (several `Field.Root`s, for example) under a shared
 * `Fieldset.Legend`, announced as a named group. It has no border by default; add one
 * with `className` if needed.
 *
 * `ref`, `className` and native props go to the `<fieldset>` element. Use `render` to
 * replace it.
 */
function FieldsetRoot({ className, "aria-describedby": ariaDescribedBy, ...props }: FieldsetRootProps) {
  const [descriptionId, setDescriptionId] = useState<string | undefined>(undefined);
  const describedBy = [ariaDescribedBy, descriptionId].filter(Boolean).join(" ") || undefined;
  return (
    <FieldsetDescriptionContext.Provider value={setDescriptionId}>
      <BaseFieldset.Root
        className={styles.root({ className })}
        aria-describedby={describedBy}
        {...props}
      />
    </FieldsetDescriptionContext.Provider>
  );
}

export interface FieldsetLegendProps extends Omit<BaseFieldset.Legend.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The fieldset's visible title, announced as the name of the group. Dims when the
 * fieldset is disabled.
 *
 * `ref`, `className` and native props go to the legend element (a `<div>` linked to the
 * fieldset with `aria-labelledby`). Use `render` to replace it.
 */
function FieldsetLegend({ className, ...props }: FieldsetLegendProps) {
  return <BaseFieldset.Legend className={styles.legend({ className })} {...props} />;
}

export interface FieldsetDescriptionProps
  extends Omit<useRender.ComponentProps<"p">, "className" | "render"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
  /** Replaces the rendered `<p>`, keeping the part's styles and props. */
  render?: useRender.ComponentProps<"p">["render"];
}

/**
 * Help text for the whole group, announced as the fieldset's description. Place it right
 * after `Fieldset.Legend`.
 *
 * `ref`, `className` and native props go to the `<p>` element. Use `render` to replace it.
 */
function FieldsetDescription({ className, id: idProp, render, ...props }: FieldsetDescriptionProps) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const register = useContext(FieldsetDescriptionContext);
  useLayoutEffect(() => {
    register(id);
    return () => register(undefined);
  }, [id, register]);
  return useRender({
    render,
    defaultTagName: "p",
    props: { ...props, id, className: styles.description({ className }) },
  });
}

/**
 * Fieldset parts: a `Fieldset.Root` with a `Fieldset.Legend`, an optional
 * `Fieldset.Description` and the grouped controls.
 *
 * ```tsx
 * <Fieldset.Root>
 *   <Fieldset.Legend>Billing details</Fieldset.Legend>
 *   <Fieldset.Description>Shown on your invoices.</Fieldset.Description>
 *   <Field.Root>
 *     <Field.Label>Company</Field.Label>
 *     <Input name="company" />
 *   </Field.Root>
 * </Fieldset.Root>
 * ```
 */
export const Fieldset = {
  Root: FieldsetRoot,
  Legend: FieldsetLegend,
  Description: FieldsetDescription,
};
