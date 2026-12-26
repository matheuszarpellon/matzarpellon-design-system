import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import { Button } from "../button/Button";
import { reducedMotionDeclarations } from "../../test/reducedMotion";
import { Drawer, type DrawerRootProps, type DrawerSide, type DrawerSize } from "./Drawer";

const title = "Filters";
const description = "Narrow down the list of projects.";

const meta = {
  title: "Overlay/Drawer",
  component: Drawer.Root,
  args: {
    onOpenChange: fn(),
  },
  render: (args) => (
    <Drawer.Root {...args}>
      <Drawer.Trigger render={<Button>Open filters</Button>} />
      <Drawer.Content>
        <Drawer.Header>
          <Drawer.Title>{title}</Drawer.Title>
          <Drawer.Description>{description}</Drawer.Description>
        </Drawer.Header>
        <Drawer.Body>
          <p>Only active projects are shown.</p>
        </Drawer.Body>
        <Drawer.Footer>
          <Drawer.Close render={<Button variant="secondary">Cancel</Button>} />
          <Button>Apply</Button>
        </Drawer.Footer>
        <Drawer.Close />
      </Drawer.Content>
    </Drawer.Root>
  ),
} satisfies Meta<typeof Drawer.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The drawer renders in a portal, outside the story canvas. */
function queryDrawer() {
  return screen.queryByRole("dialog");
}

/** The backdrop has no role of its own: Base UI marks it `role="presentation"`. */
function getBackdrop() {
  const backdrop = document.querySelector<HTMLElement>('[role="presentation"][data-open]');
  if (backdrop == null) throw new Error("Backdrop not found");
  return backdrop;
}

function zIndexToken(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(`--mz-z-index-${name}`).trim();
}

/** Waits for the enter transition to end, so the panel sits at its final position. */
async function waitForOpenTransition(panel: HTMLElement) {
  await waitFor(() => expect(panel).not.toHaveAttribute("data-starting-style"));
  await Promise.all(panel.getAnimations().map((animation) => animation.finished));
}

/**
 * The trigger opens the drawer, named by its title and described by its description.
 * Focus moves inside, to the first focusable element. By default the panel is attached
 * to the right edge.
 */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    await expect(queryDrawer()).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Open filters" }));

    const drawer = await screen.findByRole("dialog");
    await expect(drawer).toHaveAccessibleName(title);
    await expect(drawer).toHaveAccessibleDescription(description);
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      true,
      expect.objectContaining({ reason: "trigger-press" }),
    );
    await waitFor(() => expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus());
    await expect(drawer).toHaveAttribute("data-side", "right");
  },
};

/** Escape closes the drawer and focus returns to the trigger. */
export const Escape: Story = {
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Open filters" });
    await userEvent.click(trigger);
    await screen.findByRole("dialog");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(queryDrawer()).toBeNull());
    await expect(trigger).toHaveFocus();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: "escape-key" }),
    );
  },
};

/** Clicking the backdrop closes the drawer, unless `disablePointerDismissal` is set. */
export const OutsidePress: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open filters" }));
    const drawer = await screen.findByRole("dialog");
    await waitForOpenTransition(drawer);

    // Click the part of the backdrop that the right panel does not cover.
    await userEvent.pointer({ keys: "[MouseLeft]", target: getBackdrop(), coords: { clientX: 4, clientY: 4 } });
    await waitFor(() => expect(queryDrawer()).toBeNull());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: "outside-press" }),
    );
  },
};

/** `disablePointerDismissal` keeps the drawer open when the backdrop is clicked. */
export const PointerDismissalDisabled: Story = {
  args: { disablePointerDismissal: true },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open filters" }));
    const drawer = await screen.findByRole("dialog");
    await waitForOpenTransition(drawer);

    await userEvent.pointer({ keys: "[MouseLeft]", target: getBackdrop(), coords: { clientX: 4, clientY: 4 } });
    // Give an (unexpected) close a chance to happen before asserting it did not.
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(queryDrawer()).not.toBeNull();
    await expect(args.onOpenChange).toHaveBeenCalledTimes(1);
  },
};

/**
 * The close button in the corner closes the drawer, and so does any button rendered by
 * `Drawer.Close`, such as Cancel. Focus returns to the trigger.
 */
export const CloseButton: Story = {
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Open filters" });

    await userEvent.click(trigger);
    await screen.findByRole("dialog");
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(queryDrawer()).toBeNull());
    await expect(trigger).toHaveFocus();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: "close-press" }),
    );

    await userEvent.click(trigger);
    await screen.findByRole("dialog");
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(queryDrawer()).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

const sides: DrawerSide[] = ["left", "right", "top", "bottom"];

/**
 * `side` attaches the panel to an edge of the screen, where it slides in from. Left and
 * right panels take the full height; top and bottom panels take the full width.
 */
export const Sides: Story = {
  render: (args) => (
    <div className="flex gap-2">
      {sides.map((side) => (
        <Drawer.Root key={side} {...args}>
          <Drawer.Trigger render={<Button variant="secondary">{side}</Button>} />
          <Drawer.Content side={side}>
            <Drawer.Header>
              <Drawer.Title>Side {side}</Drawer.Title>
              <Drawer.Description>The panel is attached to this edge.</Drawer.Description>
            </Drawer.Header>
            <Drawer.Close />
          </Drawer.Content>
        </Drawer.Root>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const viewport = { width: window.innerWidth, height: window.innerHeight };
    for (const side of sides) {
      await userEvent.click(canvas.getByRole("button", { name: side }));
      const drawer = await screen.findByRole("dialog", { name: `Side ${side}` });
      await waitForOpenTransition(drawer);

      const box = drawer.getBoundingClientRect();
      if (side === "left" || side === "right") {
        await expect(box.top).toBeCloseTo(0, 0);
        await expect(box.bottom).toBeCloseTo(viewport.height, 0);
        await expect(box.width).toBeLessThan(viewport.width);
        if (side === "left") await expect(box.left).toBeCloseTo(0, 0);
        else await expect(box.right).toBeCloseTo(viewport.width, 0);
      } else {
        await expect(box.left).toBeCloseTo(0, 0);
        await expect(box.right).toBeCloseTo(viewport.width, 0);
        await expect(box.height).toBeLessThan(viewport.height);
        // The default `md` size caps top and bottom panels at half the viewport height.
        await expect(getComputedStyle(drawer).maxHeight).not.toBe("none");
        if (side === "top") await expect(box.top).toBeCloseTo(0, 0);
        else await expect(box.bottom).toBeCloseTo(viewport.height, 0);
      }

      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(queryDrawer()).toBeNull());
    }
  },
};

/** `size` sets the maximum width of left and right panels: `sm`, `md` (default) and `lg`. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex gap-2">
      {(["sm", "md", "lg"] as const).map((size: DrawerSize) => (
        <Drawer.Root key={size} {...args}>
          <Drawer.Trigger render={<Button variant="secondary">{size}</Button>} />
          <Drawer.Content size={size}>
            <Drawer.Header>
              <Drawer.Title>Size {size}</Drawer.Title>
              <Drawer.Description>The panel is at most this wide.</Drawer.Description>
            </Drawer.Header>
            <Drawer.Close />
          </Drawer.Content>
        </Drawer.Root>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    // Tailwind's container scale: 20rem, 24rem and 28rem.
    const widths = { sm: "320px", md: "384px", lg: "448px" };
    for (const [size, width] of Object.entries(widths)) {
      await userEvent.click(canvas.getByRole("button", { name: size }));
      const drawer = await screen.findByRole("dialog", { name: `Size ${size}` });
      await expect(getComputedStyle(drawer).maxWidth).toBe(width);
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(queryDrawer()).toBeNull());
    }
  },
};

const paragraphs = Array.from({ length: 40 }, (_, index) => `Release note ${index + 1}: small fixes and improvements.`);

/**
 * When the content is long, `Drawer.Body` scrolls on its own while the header and the
 * footer stay in view. A body with nothing focusable takes `tabIndex={0}`, so keyboard
 * users can scroll it.
 */
export const LongContent: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <Drawer.Root {...args}>
      <Drawer.Content>
        <Drawer.Header>
          <Drawer.Title>Release notes</Drawer.Title>
          <Drawer.Description>Everything that changed this year.</Drawer.Description>
        </Drawer.Header>
        <Drawer.Body tabIndex={0} data-testid="body">
          {paragraphs.map((text) => (
            <p key={text} className="mb-4">
              {text}
            </p>
          ))}
        </Drawer.Body>
        <Drawer.Footer>
          <Drawer.Close render={<Button>Done</Button>} />
        </Drawer.Footer>
        <Drawer.Close />
      </Drawer.Content>
    </Drawer.Root>
  ),
  play: async () => {
    const drawer = await screen.findByRole("dialog", { name: "Release notes" });
    await waitForOpenTransition(drawer);
    const body = screen.getByTestId("body");
    const heading = screen.getByRole("heading", { name: "Release notes" });
    const done = screen.getByRole("button", { name: "Done" });

    await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    await expect(drawer.scrollHeight).toBe(drawer.clientHeight);

    const headingTop = heading.getBoundingClientRect().top;
    const doneBottom = done.getBoundingClientRect().bottom;
    body.scrollTop = body.scrollHeight;
    await waitFor(() => expect(body.scrollTop).toBeGreaterThan(0));
    await expect(heading.getBoundingClientRect().top).toBe(headingTop);
    await expect(done.getBoundingClientRect().bottom).toBe(doneBottom);
    await expect(doneBottom).toBeLessThanOrEqual(window.innerHeight);
  },
};

function ControlledDrawer(props: DrawerRootProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col items-start gap-4">
      <Drawer.Root
        {...props}
        open={open}
        onOpenChange={(nextOpen, details) => {
          setOpen(nextOpen);
          props.onOpenChange?.(nextOpen, details);
        }}
      >
        <Drawer.Trigger render={<Button>Open filters</Button>} />
        <Drawer.Content>
          <Drawer.Header>
            <Drawer.Title>{title}</Drawer.Title>
            <Drawer.Description>{description}</Drawer.Description>
          </Drawer.Header>
          <Drawer.Close />
        </Drawer.Content>
      </Drawer.Root>
      <p className="text-sm text-fg">The drawer is {open ? "open" : "closed"}.</p>
    </div>
  );
}

/** The parent owns the open state through `open` and `onOpenChange`, which reports the reason. */
export const Controlled: Story = {
  render: (args) => <ControlledDrawer {...args} />,
  play: async ({ args, canvas }) => {
    await expect(canvas.getByText("The drawer is closed.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Open filters" }));
    await screen.findByRole("dialog", { name: title });
    await expect(canvas.getByText("The drawer is open.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(queryDrawer()).toBeNull());
    await expect(canvas.getByText("The drawer is closed.")).toBeVisible();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: "close-press" }),
    );
    await expect(args.onOpenChange).toHaveBeenCalledTimes(2);
  },
};

/** The close button is named "Close" by default; `label` replaces the name, for example to localize it. */
export const TextOverrides: Story = {
  render: (args) => (
    <Drawer.Root {...args}>
      <Drawer.Trigger render={<Button>Abrir filtros</Button>} />
      <Drawer.Content side="left">
        <Drawer.Header>
          <Drawer.Title>Filtros</Drawer.Title>
          <Drawer.Description>Refine a lista de projetos.</Drawer.Description>
        </Drawer.Header>
        <Drawer.Close label="Fechar" />
      </Drawer.Content>
    </Drawer.Root>
  ),
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Abrir filtros" }));
    const drawer = await screen.findByRole("dialog", { name: "Filtros" });
    await expect(drawer).toHaveAccessibleDescription("Refine a lista de projetos.");
    await expect(screen.queryByRole("button", { name: "Close" })).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));
    await waitFor(() => expect(queryDrawer()).toBeNull());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: "close-press" }),
    );
  },
};

/** The panel sits on the modal layer and the backdrop just below it, on the overlay layer (ADR 0017). */
export const Layers: Story = {
  args: { defaultOpen: true },
  play: async () => {
    const drawer = await screen.findByRole("dialog");
    await expect(getComputedStyle(drawer).zIndex).toBe(zIndexToken("modal"));
    await expect(getComputedStyle(getBackdrop()).zIndex).toBe(zIndexToken("overlay"));
  },
};

/**
 * The panel slides and fades in and out, and the backdrop fades, with CSS transitions
 * that are turned off when the user prefers reduced motion.
 */
export const ReducedMotion: Story = {
  args: { defaultOpen: true },
  play: async () => {
    const drawer = await screen.findByRole("dialog");
    await expect(getComputedStyle(drawer).transitionProperty).toContain("translate");
    for (const element of [drawer, getBackdrop()]) {
      await expect(getComputedStyle(element).transitionProperty).not.toBe("none");
      await expect(reducedMotionDeclarations(element)).toMatchObject({ "transition-property": "none" });
    }
  },
};

/** In dark mode the panel and its text use the dark values of the same semantic tokens. */
export const DarkMode: Story = {
  globals: { theme: "dark" },
  args: { defaultOpen: true },
  play: async () => {
    await expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    const drawer = await screen.findByRole("dialog");
    await expect(drawer).toHaveAccessibleName(title);
    await waitFor(() => expect(drawer).toBeVisible());
  },
};
