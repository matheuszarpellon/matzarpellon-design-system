import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, fn, userEvent, waitFor, within } from "storybook/test";
import { Carousel, type CarouselRootProps } from "./Carousel";

const campaigns = ["Summer sale", "New arrivals", "Free shipping"];

function Slides({ items = campaigns }: { items?: string[] }) {
  return (
    <Carousel.Slides>
      {items.map((title) => (
        <Carousel.Slide key={title}>
          <div className="flex h-48 items-center justify-center rounded-lg bg-muted text-xl font-semibold text-fg">
            {title}
          </div>
        </Carousel.Slide>
      ))}
    </Carousel.Slides>
  );
}

const meta = {
  title: "Display/Carousel",
  component: Carousel.Root,
  args: {
    "aria-label": "Featured campaigns",
    onIndexChange: fn(),
  },
  render: (args) => (
    <Carousel.Root {...args} className="flex w-md flex-col gap-2">
      <Carousel.PlayPause className="self-start" />
      <div className="relative">
        <Slides />
        <Carousel.Previous />
        <Carousel.Next />
      </div>
      <Carousel.Indicators />
    </Carousel.Root>
  ),
} satisfies Meta<typeof Carousel.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The computed `rgb()` of a CSS color, resolved on an element inside `parent`. */
function colorOf(color: string, parent: Element = document.body) {
  const probe = document.createElement("span");
  probe.style.color = color;
  parent.append(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}

function visibleSlide(canvasElement: HTMLElement) {
  return Array.from(canvasElement.querySelectorAll<HTMLElement>('[aria-roledescription="slide"]')).find(
    (slide) => !slide.hidden,
  );
}

/**
 * A named region described as a carousel. One slide shows at a time, as a group named "1 of 3"; the buttons
 * move between them and wrap at the ends.
 */
export const Default: Story = {
  play: async ({ args, canvas, canvasElement }) => {
    const carousel = canvas.getByRole("region", { name: "Featured campaigns" });
    await expect(carousel).toHaveAttribute("aria-roledescription", "carousel");
    await expect(visibleSlide(canvasElement)).toHaveAccessibleName("1 of 3");
    await expect(visibleSlide(canvasElement)).toHaveTextContent("Summer sale");
    // Without autoPlay there is no play/pause button.
    await expect(canvas.queryByRole("button", { name: /slide show/ })).toBeNull();

    await userEvent.click(canvas.getByRole("button", { name: "Next slide" }));
    await expect(visibleSlide(canvasElement)).toHaveTextContent("New arrivals");
    await expect(args.onIndexChange).toHaveBeenLastCalledWith(1);

    await userEvent.click(canvas.getByRole("button", { name: "Previous slide" }));
    await userEvent.click(canvas.getByRole("button", { name: "Previous slide" }));
    await expect(visibleSlide(canvasElement)).toHaveTextContent("Free shipping");
    await expect(args.onIndexChange).toHaveBeenLastCalledWith(2);
  },
};

/** The indicators jump to any slide; the current one is marked `aria-current`. */
export const Indicators: Story = {
  play: async ({ canvas, canvasElement }) => {
    const third = canvas.getByRole("button", { name: "Slide 3 of 3" });
    await userEvent.click(third);
    await expect(third).toHaveAttribute("aria-current", "true");
    await expect(canvas.getByRole("button", { name: "Slide 1 of 3" })).not.toHaveAttribute("aria-current");
    await expect(visibleSlide(canvasElement)).toHaveTextContent("Free shipping");
    // Each indicator is a 24px target (WCAG 2.2 target size).
    await expect(third.getBoundingClientRect().width).toBe(24);
  },
};

/** Tab reaches the buttons, and Enter or Space activates them. */
export const KeyboardNavigation: Story = {
  play: async ({ canvas, canvasElement }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Previous slide" })).toHaveFocus();
    await userEvent.tab();
    const next = canvas.getByRole("button", { name: "Next slide" });
    await expect(next).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(visibleSlide(canvasElement)).toHaveTextContent("New arrivals");
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Slide 1 of 3" })).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(visibleSlide(canvasElement)).toHaveTextContent("Summer sale");
  },
};

/** With `loop={false}`, Previous is disabled on the first slide and Next on the last. */
export const WithoutLoop: Story = {
  args: { loop: false },
  play: async ({ canvas }) => {
    const previous = canvas.getByRole("button", { name: "Previous slide" });
    const next = canvas.getByRole("button", { name: "Next slide" });
    await expect(previous).toBeDisabled();
    await userEvent.click(next);
    await userEvent.click(next);
    await expect(next).toBeDisabled();
    await expect(previous).toBeEnabled();
  },
};

/**
 * `autoPlay` changes the slide every `interval` milliseconds. While it rotates, screen readers are not told
 * about each change; the play/pause button, first in the Tab order, stops it and the next slide picked is
 * announced.
 */
export const AutoPlay: Story = {
  args: { autoPlay: true, interval: 300 },
  play: async ({ canvas, canvasElement }) => {
    const live = canvasElement.querySelector<HTMLElement>("[aria-live]")!;
    await expect(live).toHaveAttribute("aria-live", "off");
    await waitFor(() => expect(visibleSlide(canvasElement)).toHaveTextContent("New arrivals"), { timeout: 2000 });

    const stop = canvas.getByRole("button", { name: "Stop automatic slide show" });
    await userEvent.click(stop);
    const start = canvas.getByRole("button", { name: "Start automatic slide show" });
    await expect(live).toHaveAttribute("aria-live", "polite");
    const stopped = visibleSlide(canvasElement)!.textContent;
    await new Promise((resolve) => setTimeout(resolve, 600));
    await expect(visibleSlide(canvasElement)).toHaveTextContent(stopped!);

    await userEvent.click(start);
    await expect(canvas.getByRole("button", { name: "Stop automatic slide show" })).toBeInTheDocument();
    await waitFor(() => expect(visibleSlide(canvasElement)!.textContent).not.toBe(stopped), { timeout: 2000 });
  },
};

/** The rotation pauses while the keyboard focus is inside the carousel, and resumes when it leaves. */
export const PausesOnFocus: Story = {
  args: { autoPlay: true, interval: 300 },
  render: (args) => (
    <div className="flex flex-col items-start gap-4">
      {meta.render(args)}
      <button type="button" className="text-sm text-fg underline">
        After the carousel
      </button>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Stop automatic slide show" })).toHaveFocus();
    const live = canvasElement.querySelector<HTMLElement>("[aria-live]")!;
    await expect(live).toHaveAttribute("aria-live", "polite");
    await new Promise((resolve) => setTimeout(resolve, 600));
    await expect(visibleSlide(canvasElement)).toHaveTextContent("Summer sale");

    canvas.getByRole("button", { name: "After the carousel" }).focus();
    await waitFor(() => expect(live).toHaveAttribute("aria-live", "off"));
    await waitFor(() => expect(visibleSlide(canvasElement)).toHaveTextContent("New arrivals"), { timeout: 2000 });
  },
};

/** When the user prefers reduced motion, the rotation does not start until they press play. */
export const ReducedMotion: Story = {
  args: { autoPlay: true, interval: 200 },
  // The test browser cannot switch the media query, so the story fakes it before rendering and restores it after.
  beforeEach: () => {
    const original = window.matchMedia;
    window.matchMedia = (query: string) => {
      if (!query.includes("prefers-reduced-motion")) return original.call(window, query);
      return {
        matches: true,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      } satisfies MediaQueryList;
    };
    return () => {
      window.matchMedia = original;
    };
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("button", { name: "Start automatic slide show" })).toBeInTheDocument();
    await new Promise((resolve) => setTimeout(resolve, 500));
    await expect(visibleSlide(canvasElement)).toHaveTextContent("Summer sale");
    await userEvent.click(canvas.getByRole("button", { name: "Start automatic slide show" }));
    await waitFor(() => expect(visibleSlide(canvasElement)).toHaveTextContent("New arrivals"), { timeout: 2000 });
  },
};

/** A left swipe shows the next slide, a right swipe the previous one; a short move does nothing. */
export const Swipe: Story = {
  play: async ({ canvasElement }) => {
    const slides = canvasElement.querySelector<HTMLElement>("[aria-live]")!;
    // Chromium only accepts real Touch objects in a TouchEvent.
    const touch = (clientX: number) => new Touch({ identifier: 1, target: slides, clientX, clientY: 10 });
    const swipe = (from: number, to: number) => {
      const start = touch(from);
      const end = touch(to);
      fireEvent(slides, new TouchEvent("touchstart", { bubbles: true, touches: [start], changedTouches: [start] }));
      fireEvent(slides, new TouchEvent("touchend", { bubbles: true, touches: [], changedTouches: [end] }));
    };
    swipe(300, 200);
    await expect(visibleSlide(canvasElement)).toHaveTextContent("New arrivals");
    swipe(200, 300);
    await expect(visibleSlide(canvasElement)).toHaveTextContent("Summer sale");
    swipe(200, 180);
    await expect(visibleSlide(canvasElement)).toHaveTextContent("Summer sale");
  },
};

/** With a single slide there is nothing to move between: no buttons and no indicators. */
export const SingleSlide: Story = {
  args: { autoPlay: true },
  render: (args) => (
    <Carousel.Root {...args} className="w-md">
      <Carousel.PlayPause />
      <Slides items={["Only campaign"]} />
      <Carousel.Previous />
      <Carousel.Next />
      <Carousel.Indicators />
    </Carousel.Root>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Only campaign")).toBeVisible();
    await expect(canvas.queryAllByRole("button")).toHaveLength(0);
  },
};

function ControlledCarousel(props: CarouselRootProps) {
  const [index, setIndex] = useState(1);
  return (
    <div className="flex flex-col gap-2">
      <Carousel.Root
        {...props}
        index={index}
        onIndexChange={(next) => {
          setIndex(next);
          props.onIndexChange?.(next);
        }}
        className="relative w-md"
      >
        <Slides />
        <Carousel.Previous />
        <Carousel.Next />
      </Carousel.Root>
      <p className="text-sm text-fg-muted">Index: {index}</p>
    </div>
  );
}

/** The parent owns the visible slide through `index` and `onIndexChange`. */
export const Controlled: Story = {
  render: (args) => <ControlledCarousel {...args} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(visibleSlide(canvasElement)).toHaveTextContent("New arrivals");
    await userEvent.click(canvas.getByRole("button", { name: "Next slide" }));
    await expect(canvas.getByText("Index: 2")).toBeInTheDocument();
    await expect(visibleSlide(canvasElement)).toHaveTextContent("Free shipping");
  },
};

/** Every text can be replaced, to localize the component. */
export const Localized: Story = {
  args: {
    "aria-label": "Campanhas da loja",
    autoPlay: true,
    roleDescription: "carrossel",
    slideRoleDescription: "banner",
    getSlideLabel: (slide: number, total: number) => `${slide} de ${total}`,
  },
  render: (args) => (
    <Carousel.Root {...args} className="flex w-md flex-col gap-2">
      <Carousel.PlayPause pauseLabel="Pausar a troca automática" playLabel="Retomar a troca automática" />
      <div className="relative">
        <Slides />
        <Carousel.Previous label="Banner anterior" />
        <Carousel.Next label="Próximo banner" />
      </div>
      <Carousel.Indicators getLabel={(slide, total) => `Banner ${slide} de ${total}`} />
    </Carousel.Root>
  ),
  play: async ({ canvas, canvasElement }) => {
    const carousel = canvas.getByRole("region", { name: "Campanhas da loja" });
    await expect(carousel).toHaveAttribute("aria-roledescription", "carrossel");
    const slide = canvasElement.querySelector<HTMLElement>('[aria-roledescription="banner"]:not([hidden])')!;
    await expect(slide).toHaveAccessibleName("1 de 3");
    await expect(canvas.getByRole("button", { name: "Pausar a troca automática" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Banner anterior" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Próximo banner" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Banner 2 de 3" })).toBeInTheDocument();
  },
};

/** The controls and indicators in dark mode, so axe checks the dark colors. */
export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: (args) => <div className="rounded-lg bg-canvas p-6">{meta.render(args)}</div>,
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await expect(canvas.getByRole("region", { name: "Featured campaigns" })).toBeVisible();
  },
};

/**
 * The default look comes from component tokens that reproduce the earlier fixed values: 40px arrows with the
 * Button's radius and shadow, 8px from the edges, and 24px indicator targets with 8px dots (20px when current)
 * and no border.
 */
export const DefaultTokens: Story = {
  args: { autoPlay: true, interval: 60_000 },
  play: async ({ canvas }) => {
    const next = canvas.getByRole("button", { name: "Next slide" });
    const nextStyle = getComputedStyle(next);
    await expect(nextStyle.width).toBe("40px");
    await expect(nextStyle.height).toBe("40px");
    await expect(nextStyle.marginTop).toBe("-20px");
    await expect(nextStyle.right).toBe("8px");
    // The Button's radius (`--mz-button-radius`, `radius.md`) and no shadow.
    await expect(nextStyle.borderTopLeftRadius).toBe("6px");
    await expect(nextStyle.boxShadow).not.toMatch(/[1-9]px/);
    await expect(getComputedStyle(next.querySelector("svg")!).width).toBe("16px");

    const indicator = canvas.getByRole("button", { name: "Slide 2 of 3" });
    await expect(getComputedStyle(indicator).width).toBe("24px");
    const dot = getComputedStyle(indicator.firstElementChild!);
    await expect(dot.width).toBe("8px");
    await expect(dot.height).toBe("8px");
    await expect(dot.borderTopWidth).toBe("0px");
    const current = getComputedStyle(canvas.getByRole("button", { name: "Slide 1 of 3" }).firstElementChild!);
    await expect(current.width).toBe("20px");
    // The dots keep the strong border color, and the current one the primary color.
    await expect(dot.backgroundColor).toBe(colorOf("var(--mz-color-border-strong)", indicator));
    await expect(current.backgroundColor).toBe(colorOf("var(--mz-color-primary-default)", indicator));

    // The play/pause button is still an icon button by default, with no visible text.
    const stop = canvas.getByRole("button", { name: "Stop automatic slide show" });
    // Its only text is the screen-reader label.
    await expect(stop).toHaveTextContent(/^Stop automatic slide show$/);
  },
};

/**
 * A theme reshapes the controls with tokens only: round 56px arrows with a 24px icon and a smaller hard
 * shadow, 24px from the edges, and 44px indicator targets with bordered 16×14px dots (34px when current).
 */
export const ThemedControls: Story = {
  args: { autoPlay: true, interval: 60_000 },
  render: (args) => (
    <div
      style={
        {
          "--mz-carousel-arrow-size": "3.5rem",
          "--mz-carousel-arrow-icon-size": "1.5rem",
          "--mz-carousel-arrow-radius": "var(--mz-radius-full)",
          "--mz-carousel-arrow-shadow": "3px 3px 0 var(--mz-color-fg-default)",
          "--mz-carousel-arrow-inset": "1.5rem",
          "--mz-carousel-indicator-target-size": "2.75rem",
          "--mz-carousel-indicator-width": "1rem",
          "--mz-carousel-indicator-height": "0.875rem",
          "--mz-carousel-indicator-current-width": "2.125rem",
          "--mz-carousel-indicator-border-width": "3px",
          "--mz-carousel-indicator-color": "var(--mz-color-bg-surface)",
          "--mz-carousel-indicator-current-color": "var(--mz-color-fg-default)",
          "--mz-carousel-indicator-border-color": "var(--mz-color-fg-default)",
          "--mz-carousel-play-pause-shadow": "none",
        } as React.CSSProperties
      }
    >
      {meta.render(args)}
    </div>
  ),
  play: async ({ canvas }) => {
    const previous = getComputedStyle(canvas.getByRole("button", { name: "Previous slide" }));
    await expect(previous.width).toBe("56px");
    await expect(previous.marginTop).toBe("-28px");
    await expect(previous.left).toBe("24px");
    await expect(previous.boxShadow).toContain("3px 3px 0px 0px");
    await expect(Number.parseFloat(previous.borderTopLeftRadius)).toBeGreaterThanOrEqual(28);
    await expect(getComputedStyle(canvas.getByRole("button", { name: "Previous slide" }).querySelector("svg")!).width).toBe("24px");

    const indicator = canvas.getByRole("button", { name: "Slide 2 of 3" });
    await expect(getComputedStyle(indicator).width).toBe("44px");
    const dot = getComputedStyle(indicator.firstElementChild!);
    await expect(dot.width).toBe("16px");
    await expect(dot.height).toBe("14px");
    await expect(dot.borderTopWidth).toBe("3px");
    await expect(getComputedStyle(canvas.getByRole("button", { name: "Slide 1 of 3" }).firstElementChild!).width).toBe("34px");

    await expect(getComputedStyle(canvas.getByRole("button", { name: "Stop automatic slide show" })).boxShadow).toBe("none");
  },
};

/**
 * `showText` adds a short visible text to the play/pause button ("Stop" and "Start" by default, replaced with
 * `pauseText` and `playText`). Screen readers still read the label, which starts with the same word.
 */
export const PlayPauseWithText: Story = {
  args: { autoPlay: true, interval: 60_000 },
  render: (args) => (
    <Carousel.Root {...args} className="flex w-md flex-col gap-2">
      <Carousel.PlayPause className="self-start" showText />
      <div className="relative">
        <Slides />
        <Carousel.Previous />
        <Carousel.Next />
      </div>
      <Carousel.Indicators />
    </Carousel.Root>
  ),
  play: async ({ canvas }) => {
    const stop = canvas.getByRole("button", { name: "Stop automatic slide show" });
    await expect(stop).toHaveTextContent("Stop");
    // Keyboard: Tab reaches it first, Enter stops the rotation and the text follows the state.
    await userEvent.tab();
    await expect(stop).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    const start = canvas.getByRole("button", { name: "Start automatic slide show" });
    await expect(start).toHaveTextContent("Start");
    await expect(start).toHaveFocus();
  },
};

/**
 * With a breakpoint, the text shows only from it on (here `md`): below it the button is square, icon only.
 * The texts and labels are localized by props.
 */
export const PlayPauseTextFromBreakpoint: Story = {
  args: { autoPlay: true, interval: 60_000 },
  render: (args) => (
    <Carousel.Root {...args} className="flex w-md flex-col gap-2">
      <Carousel.PlayPause
        className="self-start"
        size="touch"
        showText="md"
        pauseText="Pausar"
        playText="Retomar"
        pauseLabel="Pausar a troca automática dos banners"
        playLabel="Retomar a troca automática dos banners"
      />
      <div className="relative">
        <Slides />
      </div>
    </Carousel.Root>
  ),
  play: async ({ canvas }) => {
    const pause = canvas.getByRole("button", { name: "Pausar a troca automática dos banners" });
    await expect(pause).toHaveTextContent("Pausar");
    const text = Array.from(pause.querySelectorAll("span"))
      .filter((span) => span.textContent === "Pausar")
      .at(-1)!;
    await expect(text).toHaveClass("hidden", "md:inline");
    await expect(pause).toHaveClass("size-[var(--mz-button-height-touch,--spacing(11))]", "px-0", "md:w-auto", "md:px-4");
    const wide = matchMedia("(min-width: 48rem)").matches;
    // Below the breakpoint, the square keeps the 44px of the touch size.
    if (!wide) await expect(getComputedStyle(pause).width).toBe("44px");
    // A flex item is blockified, so a visible text reports `block`.
    await expect(getComputedStyle(text).display === "none").toBe(!wide);
    await userEvent.click(pause);
    await expect(canvas.getByRole("button", { name: "Retomar a troca automática dos banners" })).toHaveTextContent("Retomar");
  },
};

/*
 * A theme set only in an area of the page: a class on an element inside the one with data-theme. The
 * arrows' radius and shadow and PlayPause's shadows are optional tokens read with the Button's tokens as
 * the fallback on the button itself, so a class that changes the Button reaches them; the indicator
 * tokens set in the class reach the dots.
 */
const areaThemeCss = `
.carousel-area-theme {
  --mz-button-radius: var(--mz-radius-xl);
  --mz-button-shadow: 4px 4px 0 var(--mz-color-fg-default);
  --mz-button-active-shadow: 1px 1px 0 var(--mz-color-fg-default);
  --mz-button-radius-lg: var(--mz-radius-full);
  --mz-carousel-indicator-radius: 0px;
  --mz-carousel-indicator-border-width: 2px;
  --mz-carousel-indicator-current-color: var(--mz-color-fg-default);
}
`;

/** A theme in a nested class reaches the arrows, the indicators and PlayPause, per size. */
export const AreaTheme: Story = {
  args: { autoPlay: true, interval: 60_000 },
  render: (args) => (
    <div className="flex flex-col gap-6">
      <style>{areaThemeCss}</style>
      <div data-testid="default">{meta.render(args)}</div>
      <div className="carousel-area-theme flex flex-col gap-6" data-testid="area">
        {meta.render({ ...args, "aria-label": "Area campaigns" })}
        <Carousel.Root {...args} aria-label="Large controls" className="flex w-md flex-col gap-2">
          <Carousel.PlayPause size="lg" showText />
          <div className="relative">
            <Slides />
            <Carousel.Previous size="lg" />
            <Carousel.Next size="lg" />
          </div>
        </Carousel.Root>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const shapeOf = (testId: string) => {
      const region = within(within(canvas.getByTestId(testId)).getAllByRole("region")[0]!);
      const button = (name: string) => region.getByRole("button", { name });
      const next = getComputedStyle(button("Next slide"));
      const stop = getComputedStyle(button("Stop automatic slide show"));
      const dot = getComputedStyle(button("Slide 1 of 3").firstElementChild!);
      return {
        arrowRadius: next.borderTopLeftRadius,
        arrowShadow: next.boxShadow,
        playPauseShadow: stop.boxShadow,
        dotRadius: dot.borderTopLeftRadius,
        dotBorder: dot.borderTopWidth,
        dotColor: dot.backgroundColor,
      };
    };
    const base = shapeOf("default");
    await expect(base).toMatchObject({ arrowRadius: "6px", dotBorder: "0px" });
    await expect(base.arrowShadow).not.toMatch(/[1-9]px/);
    await expect(base.playPauseShadow).not.toMatch(/[1-9]px/);
    await expect(Number.parseFloat(base.dotRadius)).toBeGreaterThan(3);

    const area = shapeOf("area");
    await expect(area).toMatchObject({ arrowRadius: "12px", dotRadius: "0px", dotBorder: "2px" });
    await expect(area.arrowShadow).toContain("4px 4px 0px 0px");
    await expect(area.playPauseShadow).toContain("4px 4px 0px 0px");
    await expect(area.dotColor).not.toBe(base.dotColor);

    // The arrows and PlayPause of a size follow the Button's tokens of that size.
    const large = within(canvas.getByRole("region", { name: "Large controls" }));
    const largeNext = getComputedStyle(large.getByRole("button", { name: "Next slide" }));
    await expect(Number.parseFloat(largeNext.borderTopLeftRadius)).toBeGreaterThanOrEqual(24);
    await expect(largeNext.boxShadow).toContain("4px 4px 0px 0px");
    const largeStop = large.getByRole("button", { name: "Stop automatic slide show" });
    await expect(getComputedStyle(largeStop).boxShadow).toContain("4px 4px 0px 0px");
    // Pressed, it reads its optional token with the Button's active shadow as the fallback.
    await expect(largeStop).toHaveClass(
      "not-data-disabled:active:shadow-[shadow:var(--mz-carousel-play-pause-active-shadow,var(--mz-button-active-shadow))]",
    );
  },
};

/*
 * A theme set in a class of an area that changes only semantic tokens: the colors the dots use and the
 * grid unit. The carousel's optional tokens fall back to them on the element itself, so the arrows and the
 * indicators follow the area.
 */
const semanticAreaThemeCss = `
.carousel-semantic-area-theme {
  --mz-color-border-strong: var(--mz-color-fg-muted);
  --mz-color-primary-default: var(--mz-color-fg-default);
  --mz-spacing-base: 0.3125rem;
}
`;

/** A theme in a nested class that changes semantic tokens reaches the arrows and the indicators. */
export const SemanticAreaTheme: Story = {
  render: (args) => (
    <>
      <style>{semanticAreaThemeCss}</style>
      <div className="carousel-semantic-area-theme">{meta.render(args)}</div>
    </>
  ),
  play: async ({ canvas }) => {
    const area = canvas.getByRole("region", { name: "Featured campaigns" }).parentElement!;
    // A 5px grid: 50px arrows 10px from the edges with a 20px icon.
    const next = canvas.getByRole("button", { name: "Next slide" });
    const nextStyle = getComputedStyle(next);
    await expect(nextStyle.width).toBe("50px");
    await expect(nextStyle.marginTop).toBe("-25px");
    await expect(nextStyle.right).toBe("10px");
    await expect(getComputedStyle(next.querySelector("svg")!).width).toBe("20px");
    // 30px targets with 10px dots (25px when current), in the area's colors.
    const indicator = canvas.getByRole("button", { name: "Slide 2 of 3" });
    await expect(getComputedStyle(indicator).width).toBe("30px");
    const dot = getComputedStyle(indicator.firstElementChild!);
    await expect(dot.width).toBe("10px");
    await expect(dot.height).toBe("10px");
    await expect(dot.backgroundColor).toBe(colorOf("var(--mz-color-fg-muted)", area));
    const current = getComputedStyle(canvas.getByRole("button", { name: "Slide 1 of 3" }).firstElementChild!);
    await expect(current.width).toBe("25px");
    await expect(current.backgroundColor).toBe(colorOf("var(--mz-color-fg-default)", area));
  },
};

/**
 * The square PlayPause (with `showText` from a breakpoint) follows the Button's height token of its size:
 * a theme that sets `--mz-button-height-md` makes the square that big too, also in a class of an area.
 */
export const PlayPauseSquareFollowsButtonHeight: Story = {
  // A phone viewport, below the `lg` breakpoint, so the button is the square.
  globals: { viewport: { value: "mobile2", isRotated: false } },
  args: { autoPlay: true, interval: 60_000 },
  render: (args) => (
    <>
      <style>{`.carousel-button-height-theme { --mz-button-height-md: 3rem; }`}</style>
      <div className="carousel-button-height-theme">
        <Carousel.Root {...args} className="flex w-md flex-col gap-2">
          <Carousel.PlayPause className="self-start" showText="lg" />
          <div className="relative">
            <Slides />
          </div>
        </Carousel.Root>
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const stop = canvas.getByRole("button", { name: "Stop automatic slide show" });
    await expect(stop).toHaveClass("size-[var(--mz-button-height-md,--spacing(10))]", "lg:w-auto");
    await expect(matchMedia("(min-width: 64rem)").matches).toBe(false);
    await expect(getComputedStyle(stop).height).toBe("48px");
    await expect(getComputedStyle(stop).width).toBe("48px");
  },
};
