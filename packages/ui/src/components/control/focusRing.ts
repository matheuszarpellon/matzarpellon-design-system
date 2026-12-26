/**
 * The focus ring shared by every focusable component (Button, Link, form controls), shown
 * on keyboard focus only. `outline-none` also resets Tailwind's outline style, so focus
 * sets it back to solid: without `outline-solid` the ring would have a width but no line.
 */
export const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-border-focus";
