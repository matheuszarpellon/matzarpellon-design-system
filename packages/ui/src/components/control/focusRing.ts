/**
 * The focus ring shared by every focusable component (Button, Link, form controls), shown
 * on keyboard focus only. `outline-none` also resets Tailwind's outline style, so focus
 * sets it back to solid: without `outline-solid` the ring would have a width but no line.
 * Width and offset come from the `--mz-focus-ring-*` tokens, so a theme with thicker
 * borders can grow the ring with them.
 */
export const focusRing =
  "outline-none focus-visible:outline-(length:--mz-focus-ring-width) focus-visible:outline-solid focus-visible:outline-offset-(--mz-focus-ring-offset) focus-visible:outline-border-focus";
