"use client";

import { createContext, useContext } from "react";

interface FieldContextValue {
  /** Whether a `Field.Root` surrounds the control. */
  inField: boolean;
  /** Whether the field's control must have a value before the form is submitted. */
  required: boolean;
  /** Whether the field was marked invalid from outside (the `invalid` prop). */
  invalid: boolean;
}

/**
 * Carries the states that Base UI's Field.Root does not forward by itself from
 * Field.Root to the other parts: `required` (to the label and the control) and
 * `invalid` (to the error, which Base UI only shows on failed native validation).
 */
export const FieldContext = createContext<FieldContextValue>({
  inField: false,
  required: false,
  invalid: false,
});

export function useFieldContext(): FieldContextValue {
  return useContext(FieldContext);
}
