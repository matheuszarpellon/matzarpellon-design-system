import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef } from "react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import { alertTones } from "../alert/alertTones";
import { Button } from "../button/Button";
import { reducedMotionDeclarations } from "../../test/reducedMotion";
import { Toaster, type ToasterProps } from "./Toast";
import { createToastManager, toast, type ToastManager } from "./toastManager";

/** A plain function, outside any React component, that calls the module-level API. */
function notifySaved() {
  toast.add({ tone: "success", title: "Changes saved", description: "Your profile is up to date." });
}

const meta = {
  title: "Feedback/Toast",
  component: Toaster,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Toaster>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Toasts render in a portal, outside the story canvas. Low-priority toasts are `dialog`s named by their title. */
function findToast(title: string) {
  return screen.findByRole("dialog", { name: title });
}

/** Waits until the toast has finished its enter transition. */
async function findVisibleToast(title: string) {
  const element = await findToast(title);
  await waitFor(() => expect(element).toBeVisible());
  return element;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * `toast.add()` works from anywhere, React component or not: the button's handler is a
 * plain function that calls the default manager, and the `Toaster` renders the toast.
 */
export const Imperative: Story = {
  render: (args) => (
    <div className="p-4">
      <Button onClick={notifySaved}>Save</Button>
      <Toaster {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    const item = await findVisibleToast("Changes saved");
    await expect(item).toHaveAccessibleDescription("Your profile is up to date.");
    // The stack sits on the toast layer (`--mz-z-index-toast`).
    const region = screen.getByRole("region", { name: "Notifications" });
    const layer = getComputedStyle(document.documentElement).getPropertyValue("--mz-z-index-toast").trim();
    await expect(getComputedStyle(region).zIndex).toBe(layer);
    toast.dismiss();
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
};

const tonesManager = createToastManager();

const toneTitles = {
  info: "New version available",
  success: "Changes saved",
  warning: "Storage almost full",
  danger: "Payment failed",
} as const;

/**
 * The same tones and icons as Alert. The region is a polite live region, so `info` and
 * `success` wait for a pause; `warning` and `danger` are also copied to an `alert` and
 * interrupt the screen reader.
 */
export const Tones: Story = {
  args: { manager: tonesManager, timeout: 0 },
  render: (args) => (
    <div className="flex gap-2 p-4">
      {alertTones.map((tone) => (
        <Button key={tone} variant="secondary" onClick={() => tonesManager.add({ tone, title: toneTitles[tone] })}>
          {tone}
        </Button>
      ))}
      <Toaster {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const region = screen.getByRole("region", { name: "Notifications" });
    await expect(region).toHaveAttribute("aria-live", "polite");

    for (const tone of ["info", "success"] as const) {
      await userEvent.click(canvas.getByRole("button", { name: tone }));
      const item = await findVisibleToast(toneTitles[tone]);
      await expect(item).toHaveAttribute("data-tone", tone);
      await expect(region).toContainElement(item);
    }
    await expect(screen.queryByRole("alert")).toBeNull();

    for (const tone of ["warning", "danger"] as const) {
      await userEvent.click(canvas.getByRole("button", { name: tone }));
      await waitFor(() =>
        expect(screen.getAllByRole("alert").some((alert) => alert.textContent?.includes(toneTitles[tone]))).toBe(true),
      );
      await waitFor(() => expect(document.querySelector(`[data-tone="${tone}"]`)).toBeVisible());
    }
  },
};

/** Tones in dark mode. */
export const TonesDark: Story = {
  ...Tones,
  globals: { theme: "dark" },
  play: async (context) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await Tones.play?.(context);
  },
};

const stackManager = createToastManager();

function StackingDemo(props: ToasterProps) {
  const uploads = useRef(0);
  return (
    <div className="p-4">
      <Button onClick={() => stackManager.add({ title: `Upload ${++uploads.current} done` })}>Upload</Button>
      <Toaster {...props} />
    </div>
  );
}

/** New toasts stack on top of the older ones, without covering them. */
export const Stacking: Story = {
  args: { manager: stackManager, timeout: 0 },
  render: (args) => <StackingDemo {...args} />,
  play: async ({ canvas }) => {
    for (let i = 0; i < 3; i++) {
      await userEvent.click(canvas.getByRole("button", { name: "Upload" }));
    }
    const first = await findVisibleToast("Upload 1 done");
    const second = await findVisibleToast("Upload 2 done");
    const third = await findVisibleToast("Upload 3 done");
    // The newest is at the bottom; each older one sits fully above the next.
    await waitFor(() => {
      expect(second.getBoundingClientRect().bottom).toBeLessThanOrEqual(third.getBoundingClientRect().top);
      expect(first.getBoundingClientRect().bottom).toBeLessThanOrEqual(second.getBoundingClientRect().top);
    });
  },
};

const timeoutManager = createToastManager();

/** A toast closes on its own after its timeout (here 300ms, from the `Toaster`). */
export const AutoClose: Story = {
  args: { manager: timeoutManager, timeout: 300 },
  render: (args) => (
    <div className="p-4">
      <Button onClick={() => timeoutManager.add({ title: "Link copied" })}>Copy link</Button>
      <Toaster {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Copy link" }));
    await findToast("Link copied");
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Link copied" })).toBeNull(), { timeout: 2000 });
  },
};

const hoverManager = createToastManager();

/** The timers pause while the pointer is over the toasts, and resume when it leaves. */
export const PauseOnHover: Story = {
  args: { manager: hoverManager, timeout: 300 },
  render: (args) => (
    <div className="p-4">
      <Button onClick={() => hoverManager.add({ title: "Link copied" })}>Copy link</Button>
      <Toaster {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Copy link" }));
    const item = await findVisibleToast("Link copied");
    await userEvent.hover(item);
    await sleep(700);
    await expect(item).toBeInTheDocument();

    await userEvent.unhover(item);
    await userEvent.hover(canvas.getByRole("button", { name: "Copy link" }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Link copied" })).toBeNull(), { timeout: 2000 });
  },
};

const focusManager = createToastManager();

/**
 * The timers also pause while the keyboard focus is in the toasts. F6 moves the focus
 * to the toasts, and F6 again moves it back to where it was.
 */
export const PauseOnFocus: Story = {
  args: { manager: focusManager, timeout: 300 },
  render: (args) => (
    <div className="p-4">
      <Button onClick={() => focusManager.add({ title: "Link copied" })}>Copy link</Button>
      <Toaster {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Copy link" });
    await userEvent.click(button);
    const item = await findToast("Link copied");
    await userEvent.keyboard("{F6}");
    await userEvent.tab();
    await expect(item).toHaveFocus();
    await sleep(700);
    await expect(item).toBeInTheDocument();

    await userEvent.keyboard("{F6}");
    await expect(button).toHaveFocus();
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Link copied" })).toBeNull(), { timeout: 2000 });
  },
};

const actionManager = createToastManager();
const onUndo = fn();

/** An optional action, reachable with the keyboard. Activating it calls `onClick` and closes the toast. */
export const WithAction: Story = {
  args: { manager: actionManager, timeout: 0 },
  render: (args) => (
    <div className="p-4">
      <Button
        onClick={() =>
          actionManager.add({ title: "Message archived", action: { label: "Undo", onClick: onUndo } })
        }
      >
        Archive
      </Button>
      <Toaster {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    onUndo.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "Archive" }));
    const item = await findToast("Message archived");
    await userEvent.keyboard("{F6}");
    await userEvent.tab();
    await expect(item).toHaveFocus();
    await userEvent.tab();
    const undo = screen.getByRole("button", { name: "Undo" });
    await expect(undo).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(onUndo).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Message archived" })).toBeNull());
  },
};

const closeManager = createToastManager();

/** Every toast has a close button; `closeLabel` (and `aria-label` for the region) localize the default text. */
export const CloseButton: Story = {
  args: { manager: closeManager, timeout: 0, closeLabel: "Fechar", "aria-label": "Notificações" },
  render: (args) => (
    <div className="p-4">
      <Button onClick={() => closeManager.add({ title: "Convite enviado" })}>Convidar</Button>
      <Toaster {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Convidar" }));
    await findVisibleToast("Convite enviado");
    await expect(screen.getByRole("region", { name: "Notificações" })).toBeInTheDocument();
    await userEvent.keyboard("{F6}");
    await userEvent.tab();
    await userEvent.tab();
    const close = screen.getByRole("button", { name: "Fechar" });
    await expect(close).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Convite enviado" })).toBeNull());
  },
};

const updateManager = createToastManager();

/** `toast.update()` changes a shown toast, for example from "Saving…" to "Saved". */
export const Update: Story = {
  args: { manager: updateManager, timeout: 0 },
  render: (args) => (
    <div className="p-4">
      <Button
        onClick={() => {
          const id = updateManager.add({ title: "Saving…" });
          setTimeout(() => updateManager.update(id, { tone: "success", title: "Saved" }), 100);
        }}
      >
        Save
      </Button>
      <Toaster {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    const item = await findToast("Saving…");
    await expect(item).toHaveAttribute("data-tone", "info");
    await waitFor(() => expect(item).toHaveAccessibleName("Saved"));
    await expect(item).toHaveAttribute("data-tone", "success");
  },
};

const motionManager = createToastManager();

/** Toasts fade in and out with CSS transitions, which are turned off when the user prefers reduced motion. */
export const ReducedMotion: Story = {
  args: { manager: motionManager, timeout: 0 },
  render: (args) => (
    <div className="p-4">
      <Button onClick={() => motionManager.add({ title: "Link copied" })}>Copy link</Button>
      <Toaster {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Copy link" }));
    const item = await findVisibleToast("Link copied");
    await expect(getComputedStyle(item).transitionProperty).not.toBe("none");
    await expect(reducedMotionDeclarations(item)).toMatchObject({ "transition-property": "none" });
  },
};

const classNameRef = { current: null as HTMLDivElement | null };

/** `className`, `ref` and native props go to the region; the consumer's classes win on conflicts. */
export const CustomClassName: Story = {
  args: {
    manager: createToastManager(),
    className: "bottom-8",
    toastClassName: "shadow-sm",
    "data-testid": "toaster",
    ref: (element: HTMLDivElement | null) => {
      classNameRef.current = element;
    },
  } as Story["args"],
  play: async ({ args }) => {
    const region = screen.getByRole("region", { name: "Notifications" });
    await expect(region).toHaveClass("bottom-8");
    await expect(region).not.toHaveClass("bottom-4");
    await expect(region).toHaveAttribute("data-testid", "toaster");
    await expect(classNameRef.current).toBe(region);

    // `toastClassName` reaches every toast box, and wins over the default shadow.
    (args.manager as ToastManager).add({ title: "Styled toast", timeout: 0 });
    const box = (await screen.findByText("Styled toast")).closest("[data-tone]");
    await expect(box).toHaveClass("shadow-sm");
    await expect(box).not.toHaveClass("shadow-lg");
  },
};
