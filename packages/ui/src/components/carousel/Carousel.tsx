"use client";

import { useRender } from "@base-ui/react/use-render";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentPropsWithRef,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
  type TouchEvent,
} from "react";
import { tv } from "tailwind-variants";
import { focusRing } from "../control/focusRing";
import { Button } from "../button/Button";
import { IconButton, type IconButtonProps } from "../icon-button/IconButton";
import type { PartProps } from "../../utils/createPart";

/** How far, in pixels, a finger must move sideways for a touch to count as a swipe. */
const SWIPE_THRESHOLD = 40;

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(notify: () => void) {
  const query = matchMedia(REDUCED_MOTION);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

/** Whether the user asked the system to reduce motion. Unknown while rendering on the server: `false`. */
function useReducedMotion() {
  return useSyncExternalStore(subscribeReducedMotion, () => matchMedia(REDUCED_MOTION).matches, () => false);
}

const carouselVariants = tv({
  slots: {
    root: "relative",
    slides: "relative",
    slide: "",
    // The arrows. Centered with a negative margin, not a translate, which the pressed state
    // of a themed button may use. Their radius and shadow come from `arrowShapeBySize`.
    step: "absolute top-1/2",
    previous: "left-[var(--mz-carousel-arrow-inset,--spacing(2))]",
    next: "right-[var(--mz-carousel-arrow-inset,--spacing(2))]",
    // Without a `size` prop, the side and the icon come from optional component tokens
    // (ADR 0032), read with 40px and 16px as the fallback (the `md` IconButton).
    stepTokenSize:
      "size-[var(--mz-carousel-arrow-size,--spacing(10))] -mt-[calc(var(--mz-carousel-arrow-size,--spacing(10))/2)] [&_svg]:size-[var(--mz-carousel-arrow-icon-size,--spacing(4))]",
    stepPropSize: "-mt-5",
    indicators: "flex items-center justify-center gap-1",
    // The button is the target (24px by default, the WCAG 2.2 target size); the dot inside
    // is the visual. Sizes, border and colors are component tokens; all but the border width
    // are optional (ADR 0032), read with today's value as the fallback, resolved on the dot.
    indicator: [
      "inline-flex size-[var(--mz-carousel-indicator-target-size,--spacing(6))] cursor-pointer items-center justify-center rounded-full",
      focusRing,
    ],
    dot: [
      "h-[var(--mz-carousel-indicator-height,--spacing(2))] w-[var(--mz-carousel-indicator-width,--spacing(2))] rounded-[var(--mz-carousel-indicator-radius,var(--mz-radius-full))]",
      "border-(length:--mz-carousel-indicator-border-width) border-[color:var(--mz-carousel-indicator-border-color,var(--mz-color-border-strong))] bg-[color:var(--mz-carousel-indicator-color,var(--mz-color-border-strong))]",
      "transition-[width,background-color] duration-(--mz-motion-duration-fast) ease-standard motion-reduce:transition-none",
      "group-aria-current/indicator:w-[var(--mz-carousel-indicator-current-width,--spacing(5))] group-aria-current/indicator:bg-[color:var(--mz-carousel-indicator-current-color,var(--mz-color-primary-default))]",
    ],
    playPause:
      "not-data-disabled:active:shadow-[shadow:var(--mz-carousel-play-pause-active-shadow,var(--mz-button-active-shadow))]",
  },
});

type ButtonSize = NonNullable<CarouselStepProps["size"]>;

/*
 * The radius and the shadow of the arrows and the shadow of PlayPause are optional tokens (ADR 0032):
 * unset by default and read with the Button's tokens of the same size as the fallback, resolved on the
 * button itself, so a theme that changes the Button only in an area of the page (a class) reaches them
 * too. Written out per size so Tailwind finds the classes.
 */
const arrowShapeBySize: Record<ButtonSize, string> = {
  sm: "rounded-[var(--mz-carousel-arrow-radius,var(--mz-button-radius-sm,var(--mz-button-radius)))] shadow-[shadow:var(--mz-carousel-arrow-shadow,var(--mz-button-shadow-sm,var(--mz-button-shadow)))]",
  md: "rounded-[var(--mz-carousel-arrow-radius,var(--mz-button-radius-md,var(--mz-button-radius)))] shadow-[shadow:var(--mz-carousel-arrow-shadow,var(--mz-button-shadow-md,var(--mz-button-shadow)))]",
  touch:
    "rounded-[var(--mz-carousel-arrow-radius,var(--mz-button-radius-touch,var(--mz-button-radius)))] shadow-[shadow:var(--mz-carousel-arrow-shadow,var(--mz-button-shadow-touch,var(--mz-button-shadow)))]",
  lg: "rounded-[var(--mz-carousel-arrow-radius,var(--mz-button-radius-lg,var(--mz-button-radius)))] shadow-[shadow:var(--mz-carousel-arrow-shadow,var(--mz-button-shadow-lg,var(--mz-button-shadow)))]",
  xl: "rounded-[var(--mz-carousel-arrow-radius,var(--mz-button-radius-xl,var(--mz-button-radius)))] shadow-[shadow:var(--mz-carousel-arrow-shadow,var(--mz-button-shadow-xl,var(--mz-button-shadow)))]",
};

const playPauseShadowBySize: Record<ButtonSize, string> = {
  sm: "shadow-[shadow:var(--mz-carousel-play-pause-shadow,var(--mz-button-shadow-sm,var(--mz-button-shadow)))]",
  md: "shadow-[shadow:var(--mz-carousel-play-pause-shadow,var(--mz-button-shadow-md,var(--mz-button-shadow)))]",
  touch: "shadow-[shadow:var(--mz-carousel-play-pause-shadow,var(--mz-button-shadow-touch,var(--mz-button-shadow)))]",
  lg: "shadow-[shadow:var(--mz-carousel-play-pause-shadow,var(--mz-button-shadow-lg,var(--mz-button-shadow)))]",
  xl: "shadow-[shadow:var(--mz-carousel-play-pause-shadow,var(--mz-button-shadow-xl,var(--mz-button-shadow)))]",
};

/**
 * PlayPause with visible text: a square, icon-only button below the breakpoint, and the
 * icon plus the text from it on. The side follows the Button's height of the same size
 * (`--mz-button-height-<size>`, optional, read with today's value as the fallback, as the
 * IconButton does). Written out in full so Tailwind finds the classes.
 */
const squareBySize = {
  sm: "size-[var(--mz-button-height-sm,--spacing(8))] px-0",
  md: "size-[var(--mz-button-height-md,--spacing(10))] px-0",
  touch: "size-[var(--mz-button-height-touch,--spacing(11))] px-0",
  lg: "size-[var(--mz-button-height-lg,--spacing(12))] px-0",
  xl: "size-[var(--mz-button-height-xl,--spacing(13))] px-0",
} as const;

const widenAt = {
  sm: { sm: "sm:w-auto sm:px-3", md: "sm:w-auto sm:px-4", touch: "sm:w-auto sm:px-4", lg: "sm:w-auto sm:px-6", xl: "sm:w-auto sm:px-7" },
  md: { sm: "md:w-auto md:px-3", md: "md:w-auto md:px-4", touch: "md:w-auto md:px-4", lg: "md:w-auto md:px-6", xl: "md:w-auto md:px-7" },
  lg: { sm: "lg:w-auto lg:px-3", md: "lg:w-auto lg:px-4", touch: "lg:w-auto lg:px-4", lg: "lg:w-auto lg:px-6", xl: "lg:w-auto lg:px-7" },
} as const;

const textFrom = { sm: "hidden sm:inline", md: "hidden md:inline", lg: "hidden lg:inline" } as const;

const styles = carouselVariants();

interface CarouselContextValue {
  index: number;
  total: number;
  loop: boolean;
  running: boolean;
  paused: boolean;
  autoPlay: boolean;
  getSlideLabel: (slide: number, total: number) => string;
  slideRoleDescription: string;
  goTo: (index: number) => void;
  togglePaused: () => void;
  setTotal: (total: number) => void;
  setTouching: (touching: boolean) => void;
}

const CarouselContext = createContext<CarouselContextValue | null>(null);

function useCarouselContext(part: string) {
  const context = useContext(CarouselContext);
  if (context == null) throw new Error(`Carousel.${part} must be used inside a Carousel.Root.`);
  return context;
}

const SlideIndexContext = createContext<number | null>(null);

export interface CarouselRootProps extends PartProps<"section"> {
  /** The index of the visible slide, starting at 0, for a controlled carousel. Pair it with `onIndexChange`. */
  index?: number;
  /**
   * The index of the slide shown first, for an uncontrolled carousel.
   * @default 0
   */
  defaultIndex?: number;
  /** Called with the new index when the slide changes, by the user or by the automatic rotation. */
  onIndexChange?: (index: number) => void;
  /**
   * Whether "next" on the last slide goes back to the first, and "previous" on the first goes to the last.
   * When false, `Carousel.Previous` and `Carousel.Next` are disabled at the ends.
   * @default true
   */
  loop?: boolean;
  /**
   * Whether the slides change on their own every `interval` milliseconds. The rotation pauses while the
   * pointer, the keyboard focus or a finger is on the carousel, stops for good with `Carousel.PlayPause`, and
   * does not start at all when the user prefers reduced motion. Always add a `Carousel.PlayPause` with it.
   * @default false
   */
  autoPlay?: boolean;
  /**
   * How long each slide stays on screen during the automatic rotation, in milliseconds. Give people enough
   * time to read it.
   * @default 6000
   */
  interval?: number;
  /**
   * What screen readers call the carousel (`aria-roledescription`). Override it to localize the text.
   * @default "carousel"
   */
  roleDescription?: string;
  /**
   * What screen readers call each slide (`aria-roledescription`). Override it to localize the text.
   * @default "slide"
   */
  slideRoleDescription?: string;
  /**
   * The accessible name of each slide. Override it to localize the text.
   * @default (slide, total) => `${slide} of ${total}`
   */
  getSlideLabel?: (slide: number, total: number) => string;
}

/**
 * The carousel: a `<section>` that shows one slide at a time, following the WAI-ARIA carousel pattern.
 * Name it with `aria-label` (for example "Featured campaigns"). `ref` and native props go to the `<section>`.
 *
 * ```tsx
 * <Carousel.Root aria-label="Featured campaigns" autoPlay>
 *   <Carousel.PlayPause />
 *   <Carousel.Slides>
 *     <Carousel.Slide>…</Carousel.Slide>
 *     <Carousel.Slide>…</Carousel.Slide>
 *   </Carousel.Slides>
 *   <Carousel.Previous />
 *   <Carousel.Next />
 *   <Carousel.Indicators />
 * </Carousel.Root>
 * ```
 */
function CarouselRoot({
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  loop = true,
  autoPlay = false,
  interval = 6000,
  roleDescription = "carousel",
  slideRoleDescription = "slide",
  getSlideLabel = (slide, total) => `${slide} of ${total}`,
  className,
  render,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: CarouselRootProps) {
  const [uncontrolledIndex, setUncontrolledIndex] = useState(defaultIndex);
  const [total, setTotal] = useState(0);
  /** The user's choice on the PlayPause button; `null` until they make one. */
  const [choice, setChoice] = useState<"paused" | "playing" | null>(null);
  const [hovering, setHovering] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [touching, setTouching] = useState(false);
  const reducedMotion = useReducedMotion();

  const index = indexProp ?? uncontrolledIndex;
  const paused = choice === "paused" || (choice === null && reducedMotion);
  const running = autoPlay && total > 1 && !paused && !hovering && !focusWithin && !touching;

  function goTo(target: number) {
    if (total === 0) return;
    const next = loop ? ((target % total) + total) % total : Math.min(Math.max(target, 0), total - 1);
    if (next === index) return;
    setUncontrolledIndex(next);
    onIndexChange?.(next);
  }

  // Each slide gets the whole interval: the countdown restarts on every change, also the manual ones.
  const goToRef = useRef(goTo);
  useLayoutEffect(() => {
    goToRef.current = goTo;
  });
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => goToRef.current(index + 1), interval);
    return () => clearTimeout(timer);
  }, [running, index, interval]);

  /**
   * Resuming starts the rotation right away: the pause from the pointer and the focus, which are on the
   * button itself, only applies again once they come back into the carousel.
   */
  function togglePaused() {
    if (!paused) return setChoice("paused");
    setChoice("playing");
    setHovering(false);
    setFocusWithin(false);
  }

  const context: CarouselContextValue = {
    index,
    total,
    loop,
    running,
    paused,
    autoPlay,
    getSlideLabel,
    slideRoleDescription,
    goTo,
    togglePaused,
    setTotal,
    setTouching,
  };

  const element = useRender({
    render,
    defaultTagName: "section",
    props: {
      "aria-roledescription": roleDescription,
      ...props,
      className: styles.root({ className }),
      // Only a real mouse: touch also fires emulated mouse events, which would stay "on" after a tap.
      onPointerEnter: (event: PointerEvent<HTMLElement>) => {
        onPointerEnter?.(event);
        if (event.pointerType === "mouse") setHovering(true);
      },
      onPointerLeave: (event: PointerEvent<HTMLElement>) => {
        onPointerLeave?.(event);
        if (event.pointerType === "mouse") setHovering(false);
      },
      onFocus: (event: FocusEvent<HTMLElement>) => {
        onFocus?.(event);
        setFocusWithin(true);
      },
      onBlur: (event: FocusEvent<HTMLElement>) => {
        onBlur?.(event);
        if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false);
      },
    },
  });

  return <CarouselContext.Provider value={context}>{element}</CarouselContext.Provider>;
}

/** Props of `Carousel.Slides`. Renders a `<div>` by default. */
export type CarouselSlidesProps = PartProps<"div">;

/**
 * Holds the `Carousel.Slide` elements and handles the swipe on touch screens. While the slides change on
 * their own, screen readers are not told about each change (`aria-live="off"`); once the rotation stops, the
 * slide the user picks is announced (`aria-live="polite"`). `ref` and native props go to the `<div>`.
 */
function CarouselSlides({ className, render, children, onTouchStart, onTouchEnd, onTouchCancel, ...props }: CarouselSlidesProps) {
  const { index, running, goTo, setTotal, setTouching } = useCarouselContext("Slides");
  const touchStart = useRef<number | null>(null);
  const slides = Children.toArray(children).filter(isValidElement);

  useLayoutEffect(() => {
    setTotal(slides.length);
  }, [slides.length, setTotal]);

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = touchStart.current;
    const end = event.changedTouches[0]?.clientX;
    touchStart.current = null;
    setTouching(false);
    if (start === null || end === undefined || Math.abs(end - start) < SWIPE_THRESHOLD) return;
    goTo(index + (end < start ? 1 : -1));
  }

  return useRender({
    render,
    defaultTagName: "div",
    props: {
      "aria-live": running ? "off" : "polite",
      ...props,
      className: styles.slides({ className }),
      onTouchStart: (event: TouchEvent<HTMLDivElement>) => {
        onTouchStart?.(event);
        touchStart.current = event.touches[0]?.clientX ?? null;
        setTouching(true);
      },
      onTouchEnd: (event: TouchEvent<HTMLDivElement>) => {
        onTouchEnd?.(event);
        handleTouchEnd(event);
      },
      onTouchCancel: (event: TouchEvent<HTMLDivElement>) => {
        onTouchCancel?.(event);
        handleTouchEnd(event);
      },
      children: slides.map((slide, slideIndex) => (
        <SlideIndexContext.Provider key={slide.key ?? slideIndex} value={slideIndex}>
          {slide}
        </SlideIndexContext.Provider>
      )),
    },
  });
}

/** Props of `Carousel.Slide`. Renders a `<div>` by default. */
export type CarouselSlideProps = PartProps<"div">;

/**
 * One slide, with any content. A group named "1 of 3" (see `getSlideLabel`) and described as a "slide".
 * Only the current slide is shown; the others are `hidden`. Place it directly inside `Carousel.Slides`.
 */
function CarouselSlide({ className, render, ...props }: CarouselSlideProps) {
  const { index, total, getSlideLabel, slideRoleDescription } = useCarouselContext("Slide");
  const slideIndex = useContext(SlideIndexContext);
  if (slideIndex == null) throw new Error("Carousel.Slide must be placed directly inside Carousel.Slides.");

  return useRender({
    render,
    defaultTagName: "div",
    props: {
      role: "group",
      "aria-roledescription": slideRoleDescription,
      "aria-label": getSlideLabel(slideIndex + 1, total),
      hidden: slideIndex !== index,
      ...props,
      className: styles.slide({ className }),
    },
  });
}

export interface CarouselStepProps
  extends Omit<IconButtonProps, "label" | "icon" | "onClick" | "children"> {
  /**
   * Accessible name of the button. Override it to localize the text.
   * @default "Previous slide" or "Next slide"
   */
  label?: string;
  /**
   * The icon of the button. Any icon component works.
   * @default a chevron from lucide-react
   */
  icon?: ReactNode;
}

function useStep(direction: -1 | 1) {
  const { index, total, loop, goTo } = useCarouselContext(direction < 0 ? "Previous" : "Next");
  const atEnd = direction < 0 ? index === 0 : index === total - 1;
  return { hidden: total <= 1, disabled: !loop && atEnd, go: () => goTo(index + direction) };
}

/**
 * Shows the previous slide. A secondary icon button, placed by default over the left edge of the carousel,
 * vertically centered (move it with `className`). Not rendered when there is only one slide.
 *
 * Its look comes from component tokens a theme can override: `--mz-carousel-arrow-radius` and
 * `--mz-carousel-arrow-shadow` (unset, the Button's radius and shadow of the same size), `--mz-carousel-arrow-inset`
 * (the distance to the edge, 8px) and, without a `size` prop, `--mz-carousel-arrow-size` and
 * `--mz-carousel-arrow-icon-size` (40px and 16px, the `md` IconButton). All are optional (ADR 0032):
 * read with the fallback on the button itself, so a theme set in a class of an area reaches them.
 */
function CarouselPrevious({ label = "Previous slide", icon, variant = "secondary", size, className, disabled, ...props }: CarouselStepProps) {
  const step = useStep(-1);
  if (step.hidden) return null;
  return (
    <IconButton
      {...props}
      variant={variant}
      size={size}
      label={label}
      icon={icon ?? <ChevronLeft />}
      disabled={disabled || step.disabled}
      onClick={step.go}
      className={stepClassName("previous", size, className)}
    />
  );
}

/** The classes of an arrow: placement, then the size from the tokens or from the `size` prop. */
function stepClassName(side: "previous" | "next", size: CarouselStepProps["size"], className: string | undefined) {
  const sizing = size === undefined ? styles.stepTokenSize() : styles.stepPropSize();
  return styles.step({ className: [styles[side](), sizing, arrowShapeBySize[size ?? "md"], className] });
}

/**
 * Shows the next slide. A secondary icon button, placed by default over the right edge of the carousel,
 * vertically centered (move it with `className`). Not rendered when there is only one slide. Styled by the
 * same tokens as `Carousel.Previous`.
 */
function CarouselNext({ label = "Next slide", icon, variant = "secondary", size, className, disabled, ...props }: CarouselStepProps) {
  const step = useStep(1);
  if (step.hidden) return null;
  return (
    <IconButton
      {...props}
      variant={variant}
      size={size}
      label={label}
      icon={icon ?? <ChevronRight />}
      disabled={disabled || step.disabled}
      onClick={step.go}
      className={stepClassName("next", size, className)}
    />
  );
}

export interface CarouselIndicatorsProps extends Omit<ComponentPropsWithRef<"div">, "className" | "children"> {
  /**
   * The accessible name of each indicator button. Override it to localize the text.
   * @default (slide, total) => `Slide ${slide} of ${total}`
   */
  getLabel?: (slide: number, total: number) => string;
  /** Extra classes for the row, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * A row of dots, one button per slide, to jump to any slide. The current one is wider, in the primary color,
 * and marked `aria-current`. Each button is a 24px target. Not rendered when there is only one slide.
 *
 * A theme changes the target and the dots with component tokens: `--mz-carousel-indicator-target-size`,
 * `-width`, `-height`, `-current-width`, `-radius`, `-border-width` (0px by default), `-border-color`,
 * `-color` and `-current-color`, all after `--mz-carousel-indicator`. All but `-border-width` are optional
 * (ADR 0032): unset, the dots read today's sizes and colors (`--mz-color-border-strong`,
 * `--mz-color-primary-default`) on the element itself.
 */
function CarouselIndicators({ getLabel = (slide, total) => `Slide ${slide} of ${total}`, className, ...props }: CarouselIndicatorsProps) {
  const { index, total, goTo } = useCarouselContext("Indicators");
  if (total <= 1) return null;
  return (
    <div {...props} className={styles.indicators({ className })}>
      {Array.from({ length: total }, (_, slideIndex) => (
        <button
          key={slideIndex}
          type="button"
          aria-label={getLabel(slideIndex + 1, total)}
          aria-current={slideIndex === index ? "true" : undefined}
          onClick={() => goTo(slideIndex)}
          className={`group/indicator ${styles.indicator()}`}
        >
          <span aria-hidden="true" className={styles.dot()} />
        </button>
      ))}
    </div>
  );
}

export interface CarouselPlayPauseProps
  extends Omit<IconButtonProps, "label" | "icon" | "onClick" | "children"> {
  /**
   * Accessible name while the slides rotate. Override it to localize the text.
   * @default "Stop automatic slide show"
   */
  pauseLabel?: string;
  /**
   * Accessible name while the rotation is stopped. Override it to localize the text.
   * @default "Start automatic slide show"
   */
  playLabel?: string;
  /**
   * The icon while the slides rotate.
   * @default a pause icon from lucide-react
   */
  pauseIcon?: ReactNode;
  /**
   * The icon while the rotation is stopped.
   * @default a play icon from lucide-react
   */
  playIcon?: ReactNode;
  /**
   * Shows a short text next to the icon. `true` always shows it; `"sm"`, `"md"` or `"lg"`
   * shows it from that breakpoint on, with a square, icon-only button below it. The text is
   * hidden from screen readers, which read `pauseLabel` or `playLabel`: start each label
   * with its text, so speech users can say what they see (WCAG 2.5.3).
   * @default false
   */
  showText?: boolean | "sm" | "md" | "lg";
  /**
   * The visible text while the slides rotate, with `showText`. Override it to localize the text.
   * @default "Stop"
   */
  pauseText?: string;
  /**
   * The visible text while the rotation is stopped, with `showText`. Override it to localize the text.
   * @default "Start"
   */
  playText?: string;
}

/**
 * Stops and restarts the automatic rotation. Put it first inside `Carousel.Root`, so it comes first in the
 * Tab order, before any slide content that moves (WAI-ARIA carousel pattern); place it visually with
 * `className`. Rendered only with `autoPlay` and more than one slide.
 *
 * An icon button by default; with `showText`, a button with the icon and a short text ("Stop", "Start").
 * Its shadow comes from `--mz-carousel-play-pause-shadow` and `--mz-carousel-play-pause-active-shadow`,
 * optional tokens (ADR 0032) that are unset and fall back to the Button's shadows of the same size.
 */
function CarouselPlayPause({
  pauseLabel = "Stop automatic slide show",
  playLabel = "Start automatic slide show",
  pauseIcon,
  playIcon,
  showText = false,
  pauseText = "Stop",
  playText = "Start",
  variant = "secondary",
  size,
  className,
  ...props
}: CarouselPlayPauseProps) {
  const { autoPlay, total, paused, togglePaused } = useCarouselContext("PlayPause");
  if (!autoPlay || total <= 1) return null;
  const label = paused ? playLabel : pauseLabel;
  const icon = paused ? (playIcon ?? <Play />) : (pauseIcon ?? <Pause />);
  if (showText === false) {
    return (
      <IconButton
        {...props}
        variant={variant}
        size={size}
        label={label}
        icon={icon}
        onClick={togglePaused}
        className={styles.playPause({ className: [playPauseShadowBySize[size ?? "md"], className] })}
      />
    );
  }
  const sized = size ?? "md";
  const responsive = showText === true ? [] : [squareBySize[sized], widenAt[showText][sized]];
  const shadow = playPauseShadowBySize[sized];
  return (
    <Button
      {...props}
      variant={variant}
      size={size}
      aria-label={label}
      startIcon={icon}
      onClick={togglePaused}
      className={styles.playPause({ className: [shadow, ...responsive, className] })}
    >
      <span aria-hidden="true" className={showText === true ? undefined : textFrom[showText]}>
        {paused ? playText : pauseText}
      </span>
    </Button>
  );
}

/**
 * Carousel parts. Shows one slide at a time, with optional automatic rotation, previous and next buttons,
 * indicators and swipe on touch screens.
 */
export const Carousel = {
  Root: CarouselRoot,
  Slides: CarouselSlides,
  Slide: CarouselSlide,
  Previous: CarouselPrevious,
  Next: CarouselNext,
  Indicators: CarouselIndicators,
  PlayPause: CarouselPlayPause,
};
