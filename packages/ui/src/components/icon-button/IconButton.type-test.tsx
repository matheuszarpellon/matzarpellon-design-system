// Type-level tests, checked by `tsc` (typecheck) and never rendered or bundled.
import { IconButton } from "./IconButton";

export const withLabel = (
  <IconButton label="Close">
    <svg />
  </IconButton>
);

export const withoutLabel = (
  // @ts-expect-error The accessible label is required.
  <IconButton>
    <svg />
  </IconButton>
);

export const ariaLabelIsNotEnough = (
  // @ts-expect-error An `aria-label` does not replace the required `label`.
  <IconButton aria-label="Close">
    <svg />
  </IconButton>
);
