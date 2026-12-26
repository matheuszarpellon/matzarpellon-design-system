import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, fn, userEvent, waitFor } from "storybook/test";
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
