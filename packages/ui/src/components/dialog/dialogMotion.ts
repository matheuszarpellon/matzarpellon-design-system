/**
 * The duration of the enter and exit animation of `Dialog` and `AlertDialog`, for the popup
 * and the backdrop. It replaces the `speed` class of `overlayMotion` (placed after it, so
 * tailwind-merge keeps this one) with the optional `--mz-dialog-motion-duration` token
 * (ADR 0032), read with `--mz-motion-duration-normal` as the fallback on the element itself.
 * `0ms` turns the animation off; `motion-reduce:transition-none` from `overlayMotion`
 * still turns it off when the user prefers reduced motion.
 */
export const dialogMotionDuration = "duration-[var(--mz-dialog-motion-duration,var(--mz-motion-duration-normal))]";
