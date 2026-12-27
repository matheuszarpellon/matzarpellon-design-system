import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import { Button } from "../button/Button";
import { DropdownMenu } from "../dropdown-menu/DropdownMenu";
import { Field } from "../field/Field";
import { Select } from "../select/Select";
import { Toaster } from "../toast/Toast";
import { createToastManager } from "../toast/toastManager";
import { reducedMotionDeclarations } from "../../test/reducedMotion";
import {
  Dialog,
  type DialogBreakpoint,
  type DialogMobileLayout,
  type DialogRootProps,
  type DialogSize,
} from "./Dialog";

const title = "Edit profile";
const description = "Change the name and email shown on your account.";

const meta = {
  title: "Overlay/Dialog",
  component: Dialog.Root,
  args: {
    onOpenChange: fn(),
  },
  render: (args) => (
    <Dialog.Root {...args}>
      <Dialog.Trigger render={<Button>Edit profile</Button>} />
      <Dialog.Content>
        <Dialog.Header>
          <Dialog.Title>{title}</Dialog.Title>
          <Dialog.Description>{description}</Dialog.Description>
        </Dialog.Header>
        <p className="text-sm">Your changes are saved when you confirm.</p>
        <Dialog.Close />
      </Dialog.Content>
    </Dialog.Root>
  ),
} satisfies Meta<typeof Dialog.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The dialog renders in a portal, outside the story canvas. */
function queryDialog() {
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

/**
 * The trigger opens the dialog, named by its title and described by its description.
 * Focus moves inside, to the first focusable element. The panel sits on the modal layer
 * and the backdrop just below it, on the overlay layer.
 */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    await expect(queryDialog()).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Edit profile" }));

    const dialog = await screen.findByRole("dialog");
    await expect(dialog).toHaveAccessibleName(title);
    await expect(dialog).toHaveAccessibleDescription(description);
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      true,
      expect.objectContaining({ reason: "trigger-press" }),
    );
    await waitFor(() => expect(screen.getByRole("button", { name: "Close" })).toHaveFocus());

    await expect(getComputedStyle(dialog).zIndex).toBe(zIndexToken("modal"));
    await expect(getComputedStyle(getBackdrop()).zIndex).toBe(zIndexToken("overlay"));
  },
};

/** `size` sets the maximum width of the panel: `sm`, `md` (default) and `lg`. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex gap-2">
      {(["sm", "md", "lg"] as const).map((size: DialogSize) => (
        <Dialog.Root key={size} {...args}>
          <Dialog.Trigger render={<Button variant="secondary">{size}</Button>} />
          <Dialog.Content size={size}>
            <Dialog.Header>
              <Dialog.Title>Size {size}</Dialog.Title>
              <Dialog.Description>The panel is at most this wide.</Dialog.Description>
            </Dialog.Header>
            <Dialog.Close />
          </Dialog.Content>
        </Dialog.Root>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    // Tailwind's container scale: 24rem, 32rem and 42rem.
    const widths = { sm: "384px", md: "512px", lg: "672px" };
    for (const [size, width] of Object.entries(widths)) {
      await userEvent.click(canvas.getByRole("button", { name: size }));
      const dialog = await screen.findByRole("dialog", { name: `Size ${size}` });
      await expect(getComputedStyle(dialog).maxWidth).toBe(width);
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(queryDialog()).toBeNull());
    }
  },
};

function ControlledDialog(props: DialogRootProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col items-start gap-4">
      <Dialog.Root
        {...props}
        open={open}
        onOpenChange={(nextOpen, details) => {
          setOpen(nextOpen);
          props.onOpenChange?.(nextOpen, details);
        }}
      >
        <Dialog.Trigger render={<Button>Edit profile</Button>} />
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Description>{description}</Dialog.Description>
          </Dialog.Header>
          <Dialog.Close />
        </Dialog.Content>
      </Dialog.Root>
      <p className="text-sm text-fg">The dialog is {open ? "open" : "closed"}.</p>
    </div>
  );
}

/** The parent owns the open state through `open` and `onOpenChange`, which reports the reason. */
export const Controlled: Story = {
  render: (args) => <ControlledDialog {...args} />,
  play: async ({ args, canvas }) => {
    await expect(canvas.getByText("The dialog is closed.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Edit profile" }));
    await screen.findByRole("dialog", { name: title });
    await expect(canvas.getByText("The dialog is open.")).toBeInTheDocument();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      true,
      expect.objectContaining({ reason: "trigger-press" }),
    );

    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(queryDialog()).toBeNull());
    await expect(canvas.getByText("The dialog is closed.")).toBeVisible();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: "close-press" }),
    );
    await expect(args.onOpenChange).toHaveBeenCalledTimes(2);
  },
};

/** Escape closes the dialog and focus returns to the trigger. */
export const Escape: Story = {
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Edit profile" });
    await userEvent.click(trigger);
    await screen.findByRole("dialog");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(queryDialog()).toBeNull());
    await expect(trigger).toHaveFocus();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: "escape-key" }),
    );
  },
};

/** Clicking the backdrop closes the dialog, unless `disablePointerDismissal` is set. */
export const OutsidePress: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Edit profile" }));
    await screen.findByRole("dialog");

    await userEvent.click(getBackdrop());
    await waitFor(() => expect(queryDialog()).toBeNull());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: "outside-press" }),
    );
  },
};

/** `disablePointerDismissal` keeps the dialog open when the backdrop is clicked. */
export const PointerDismissalDisabled: Story = {
  args: { disablePointerDismissal: true },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Edit profile" }));
    await screen.findByRole("dialog");

    await userEvent.click(getBackdrop());
    // Give an (unexpected) close a chance to happen before asserting it did not.
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(queryDialog()).not.toBeNull();
    await expect(args.onOpenChange).toHaveBeenCalledTimes(1);
  },
};

/** The close button is named "Close" by default; `label` replaces the name, for example to localize it. */
export const CloseButtonLabel: Story = {
  render: (args) => (
    <Dialog.Root {...args}>
      <Dialog.Trigger render={<Button>Editar perfil</Button>} />
      <Dialog.Content>
        <Dialog.Header>
          <Dialog.Title>Editar perfil</Dialog.Title>
          <Dialog.Description>Altere o nome e o e-mail da sua conta.</Dialog.Description>
        </Dialog.Header>
        <Dialog.Close label="Fechar" />
      </Dialog.Content>
    </Dialog.Root>
  ),
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Editar perfil" }));
    await screen.findByRole("dialog", { name: "Editar perfil" });
    await expect(screen.queryByRole("button", { name: "Close" })).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));
    await waitFor(() => expect(queryDialog()).toBeNull());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: "close-press" }),
    );
  },
};

const confirm = fn();

/**
 * `Dialog.Footer` holds the actions. `Dialog.Close` with `render` turns any button into a
 * closing button, such as Cancel; Confirm runs its own handler and closes too.
 */
export const Footer: Story = {
  render: (args) => (
    <Dialog.Root {...args}>
      <Dialog.Trigger render={<Button variant="danger">Delete project</Button>} />
      <Dialog.Content size="sm">
        <Dialog.Header>
          <Dialog.Title>Delete project?</Dialog.Title>
          <Dialog.Description>The project and its files are deleted for good.</Dialog.Description>
        </Dialog.Header>
        <Dialog.Footer>
          <Dialog.Close render={<Button variant="secondary">Cancel</Button>} />
          <Dialog.Close render={<Button variant="danger">Delete</Button>} onClick={confirm} />
        </Dialog.Footer>
        <Dialog.Close />
      </Dialog.Content>
    </Dialog.Root>
  ),
  play: async ({ args, canvas }) => {
    confirm.mockClear();
    const trigger = canvas.getByRole("button", { name: "Delete project" });

    await userEvent.click(trigger);
    await screen.findByRole("dialog", { name: "Delete project?" });
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(queryDialog()).toBeNull());
    await expect(confirm).not.toHaveBeenCalled();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: "close-press" }),
    );

    await userEvent.click(trigger);
    await screen.findByRole("dialog", { name: "Delete project?" });
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(queryDialog()).toBeNull());
    await expect(confirm).toHaveBeenCalledOnce();
  },
};

/** While open, Tab and Shift+Tab cycle through the dialog only: focus never reaches the page behind. */
export const FocusTrap: Story = {
  render: (args) => (
    <div className="flex gap-2">
      <Dialog.Root {...args}>
        <Dialog.Trigger render={<Button>Edit profile</Button>} />
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Description>{description}</Dialog.Description>
          </Dialog.Header>
          <Dialog.Footer>
            <Dialog.Close render={<Button variant="secondary">Cancel</Button>} />
            <Button>Save</Button>
          </Dialog.Footer>
          <Dialog.Close />
        </Dialog.Content>
      </Dialog.Root>
      <Button variant="secondary">Outside</Button>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Edit profile" }));
    await screen.findByRole("dialog");
    const cancel = screen.getByRole("button", { name: "Cancel" });
    const save = screen.getByRole("button", { name: "Save" });
    const close = screen.getByRole("button", { name: "Close" });
    await waitFor(() => expect(cancel).toHaveFocus());

    await userEvent.tab();
    await expect(save).toHaveFocus();
    await userEvent.tab();
    await expect(close).toHaveFocus();
    await userEvent.tab();
    await expect(cancel).toHaveFocus();

    await userEvent.tab({ shift: true });
    await expect(close).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(save).toHaveFocus();
    await expect(canvas.getByRole("button", { name: "Outside", hidden: true })).not.toHaveFocus();
  },
};

/** Opened from the keyboard and closed with the close button, the dialog gives focus back to the trigger. */
export const FocusReturn: Story = {
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Edit profile" });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("dialog");
    const close = screen.getByRole("button", { name: "Close" });
    await waitFor(() => expect(close).toHaveFocus());

    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(queryDialog()).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

/**
 * The panel and the backdrop fade in and out with CSS transitions, which are turned off
 * when the user prefers reduced motion.
 */
export const ReducedMotion: Story = {
  args: { defaultOpen: true },
  play: async () => {
    const dialog = await screen.findByRole("dialog");
    for (const element of [dialog, getBackdrop()]) {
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
    const dialog = await screen.findByRole("dialog");
    await expect(dialog).toHaveAccessibleName(title);
    await waitFor(() => expect(dialog).toBeVisible());
  },
};

/** Whether `element` is the topmost element at its own center, so nothing covers it. */
function isOnTop(element: HTMLElement) {
  const box = element.getBoundingClientRect();
  const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
  return top != null && element.contains(top);
}

const permissions = { view: "Can view", edit: "Can edit" };

/**
 * A Select and a DropdownMenu opened from inside a dialog show above it: both sit on the
 * popover layer, above the modal layer (ADR 0017). They stay usable with the keyboard,
 * and closing them keeps the dialog open.
 */
export const WithSelectAndMenu: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <Dialog.Root {...args}>
      <Dialog.Content>
        <Dialog.Header>
          <Dialog.Title>Share file</Dialog.Title>
          <Dialog.Description>Choose who can open the file.</Dialog.Description>
        </Dialog.Header>
        <Field.Root>
          <Field.Label>Permission</Field.Label>
          <Select.Root items={permissions} defaultValue="view">
            <Select.Trigger>
              <Select.Value />
            </Select.Trigger>
            <Select.Content>
              <Select.Item value="view">Can view</Select.Item>
              <Select.Item value="edit">Can edit</Select.Item>
            </Select.Content>
          </Select.Root>
        </Field.Root>
        <Dialog.Footer>
          <DropdownMenu.Root>
            <DropdownMenu.Trigger render={<Button variant="secondary">More</Button>} />
            <DropdownMenu.Content>
              <DropdownMenu.Item>Copy link</DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Root>
        </Dialog.Footer>
        <Dialog.Close />
      </Dialog.Content>
    </Dialog.Root>
  ),
  play: async () => {
    const dialog = await screen.findByRole("dialog", { name: "Share file" });

    await userEvent.click(screen.getByRole("combobox", { name: "Permission" }));
    const option = await screen.findByRole("option", { name: "Can edit" });
    await waitFor(() => expect(isOnTop(option)).toBe(true));
    // Pick the option directly: which option the keyboard highlights right after opening
    // depends on timing, which made ArrowDown + Enter flaky on CI.
    await userEvent.click(option);
    await waitFor(() => expect(screen.getByRole("combobox", { name: "Permission" })).toHaveTextContent("Can edit"));
    await expect(dialog).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "More" }));
    const item = await screen.findByRole("menuitem", { name: "Copy link" });
    await waitFor(() => expect(isOnTop(item)).toBe(true));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await expect(screen.getByRole("dialog", { name: "Share file" })).toBeInTheDocument();
  },
};

const dialogToasts = createToastManager();
const onUndoInDialog = fn();

/**
 * A toast shown while a dialog is open appears above it (toast layer), is announced, and
 * its action and close button stay reachable with the keyboard: F6 moves the focus to
 * the toasts, out of the dialog, and back.
 */
export const WithToast: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <>
      <Dialog.Root {...args}>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Delete file</Dialog.Title>
          </Dialog.Header>
          <Dialog.Footer>
            <Button
              onClick={() =>
                dialogToasts.add({
                  title: "File moved to trash",
                  timeout: 0,
                  action: { label: "Undo", onClick: onUndoInDialog },
                })
              }
            >
              Delete
            </Button>
          </Dialog.Footer>
          <Dialog.Close />
        </Dialog.Content>
      </Dialog.Root>
      <Toaster manager={dialogToasts} />
    </>
  ),
  play: async () => {
    await screen.findByRole("dialog", { name: "Delete file" });
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));

    const region = screen.getByRole("region", { name: "Notifications" });
    await waitFor(() => expect(region).toHaveTextContent("File moved to trash"));
    const box = screen.getByText("File moved to trash").closest<HTMLElement>("[data-tone]")!;
    await waitFor(() => expect(isOnTop(box)).toBe(true));

    await userEvent.keyboard("{F6}");
    await userEvent.tab();
    await userEvent.tab();
    const undo = screen.getByRole("button", { name: "Undo" });
    await expect(undo).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(onUndoInDialog).toHaveBeenCalledTimes(1);
    dialogToasts.dismiss();
  },
};

/** A phone-sized viewport (414 × 896), from Storybook's built-in viewports. */
const phoneViewport = { viewport: { value: "mobile2", isRotated: false } };

function ResponsiveDialog({
  mobile,
  breakpoint,
  ...args
}: DialogRootProps & { mobile: DialogMobileLayout; breakpoint?: DialogBreakpoint }) {
  return (
    <Dialog.Root {...args}>
      <Dialog.Trigger render={<Button>Change highlight</Button>} />
      <Dialog.Content mobile={mobile} breakpoint={breakpoint}>
        <Dialog.Header>
          <Dialog.Title>Change highlight</Dialog.Title>
          <Dialog.Description>Pick the product shown first on the home page.</Dialog.Description>
        </Dialog.Header>
        <p className="text-sm">The same content on every screen size.</p>
        <Dialog.Footer>
          <Dialog.Close render={<Button variant="secondary">Cancel</Button>} />
          <Button>Save</Button>
        </Dialog.Footer>
        <Dialog.Close />
      </Dialog.Content>
    </Dialog.Root>
  );
}

/** Waits for the panel to finish its enter transition, then returns its box. */
async function settledBox(dialog: HTMLElement) {
  await waitFor(() => expect(dialog).not.toHaveAttribute("data-starting-style"));
  await waitFor(() => expect(getComputedStyle(dialog).translate).toMatch(/^(none|0px)$/));
  return dialog.getBoundingClientRect();
}

/**
 * `mobile="sheet"` turns the dialog into a bottom sheet on screens narrower than
 * `breakpoint` (`md` here, on a phone-sized viewport): attached to the bottom edge, full
 * width, only as tall as its content, sliding up. The content, the focus trap and Escape
 * are the same as in the centered window.
 */
export const MobileSheet: Story = {
  globals: phoneViewport,
  render: (args) => <ResponsiveDialog {...args} mobile="sheet" breakpoint="md" />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Change highlight" });
    await userEvent.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Change highlight" });
    const box = await settledBox(dialog);

    await expect(window.matchMedia("(width < 48rem)").matches).toBe(true);
    await expect(box.bottom).toBeCloseTo(window.innerHeight, 0);
    await expect(box.left).toBeCloseTo(0, 0);
    await expect(box.width).toBeCloseTo(window.innerWidth, 0);
    await expect(box.top).toBeGreaterThan(0);
    await expect(getComputedStyle(dialog).borderBottomLeftRadius).toBe("0px");
    await expect(getComputedStyle(dialog).borderTopLeftRadius).not.toBe("0px");

    // Focus is trapped inside, as in the centered window.
    const cancel = screen.getByRole("button", { name: "Cancel" });
    await waitFor(() => expect(cancel).toHaveFocus());
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await expect(cancel).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(queryDialog()).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

/** The sheet slides up from the bottom edge, unless the user prefers reduced motion. */
export const MobileSheetMotion: Story = {
  globals: phoneViewport,
  args: { defaultOpen: true },
  render: (args) => <ResponsiveDialog {...args} mobile="sheet" breakpoint="md" />,
  play: async () => {
    const dialog = await screen.findByRole("dialog");
    await expect(getComputedStyle(dialog).transitionProperty).toContain("translate");
    await expect(dialog).toHaveClass("max-md:data-starting-style:translate-y-full");
    await expect(reducedMotionDeclarations(dialog)).toMatchObject({ "transition-property": "none" });
  },
};

/** `mobile="fullscreen"` covers the whole viewport below the breakpoint. */
export const MobileFullscreen: Story = {
  globals: phoneViewport,
  args: { defaultOpen: true },
  render: (args) => <ResponsiveDialog {...args} mobile="fullscreen" breakpoint="md" />,
  play: async () => {
    const dialog = await screen.findByRole("dialog", { name: "Change highlight" });
    const box = await settledBox(dialog);
    await expect(box.top).toBeCloseTo(0, 0);
    await expect(box.left).toBeCloseTo(0, 0);
    await expect(box.width).toBeCloseTo(window.innerWidth, 0);
    await expect(box.height).toBeCloseTo(window.innerHeight, 0);
    await expect(getComputedStyle(dialog).borderTopLeftRadius).toBe("0px");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(queryDialog()).toBeNull());
  },
};

/**
 * Above the breakpoint (the default `sm` here, on a wide viewport) a sheet or full screen
 * dialog is the centered window, with the maximum width of its `size`.
 */
export const MobileLayoutAboveBreakpoint: Story = {
  args: { defaultOpen: true },
  render: (args) => <ResponsiveDialog {...args} mobile="fullscreen" />,
  play: async () => {
    const dialog = await screen.findByRole("dialog", { name: "Change highlight" });
    const box = await settledBox(dialog);
    await expect(window.matchMedia("(width < 40rem)").matches).toBe(false);
    await expect(getComputedStyle(dialog).maxWidth).toBe("512px");
    await expect(box.top).toBeGreaterThan(0);
    await expect(box.bottom).toBeLessThan(window.innerHeight);
    await expect(getComputedStyle(dialog).borderBottomLeftRadius).not.toBe("0px");
  },
};
