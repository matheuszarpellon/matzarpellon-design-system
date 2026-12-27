import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type CSSProperties } from "react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import { Button } from "../button/Button";
import { reducedMotionDeclarations } from "../../test/reducedMotion";
import { AlertDialog, type AlertDialogRootProps } from "./AlertDialog";

const title = "Delete project?";
const description = "The project and its files are deleted for good.";
const onDelete = fn();

/** The alert dialog most stories share: confirm deleting a project. */
function DeleteProjectDialog(props: AlertDialogRootProps) {
  return (
    <AlertDialog.Root {...props}>
      <AlertDialog.Trigger render={<Button variant="danger">Delete project</Button>} />
      <AlertDialog.Content>
        <AlertDialog.Header>
          <AlertDialog.Title>{title}</AlertDialog.Title>
          <AlertDialog.Description>{description}</AlertDialog.Description>
        </AlertDialog.Header>
        <AlertDialog.Footer>
          <AlertDialog.Cancel />
          <AlertDialog.Action onClick={onDelete}>Delete</AlertDialog.Action>
        </AlertDialog.Footer>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}

const meta = {
  title: "Overlay/AlertDialog",
  component: AlertDialog.Root,
  args: {
    onOpenChange: fn(),
  },
  render: (args) => <DeleteProjectDialog {...args} />,
} satisfies Meta<typeof AlertDialog.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The alert dialog renders in a portal, outside the story canvas. */
function queryAlertDialog() {
  return screen.queryByRole("alertdialog");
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

/** Gives an (unexpected) close a chance to happen before asserting it did not. */
function settle() {
  return new Promise((resolve) => setTimeout(resolve, 100));
}

/**
 * The trigger opens an `alertdialog` named by its title and described by its description.
 * Focus lands on Cancel, the safe choice, so pressing Enter right away never confirms.
 */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    await expect(queryAlertDialog()).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Delete project" }));

    const dialog = await screen.findByRole("alertdialog");
    await expect(dialog).toHaveAccessibleName(title);
    await expect(dialog).toHaveAccessibleDescription(description);
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      true,
      expect.objectContaining({ reason: "trigger-press" }),
    );
    await waitFor(() => expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus());
  },
};

/** The panel sits on the modal layer and the backdrop just below it, on the overlay layer. */
export const Layers: Story = {
  args: { defaultOpen: true },
  play: async () => {
    const dialog = await screen.findByRole("alertdialog");
    await expect(getComputedStyle(dialog).zIndex).toBe(zIndexToken("modal"));
    await expect(getComputedStyle(getBackdrop()).zIndex).toBe(zIndexToken("overlay"));
  },
};

/** Escape cancels and focus returns to the trigger. */
export const Escape: Story = {
  play: async ({ args, canvas }) => {
    onDelete.mockClear();
    const trigger = canvas.getByRole("button", { name: "Delete project" });
    await userEvent.click(trigger);
    await screen.findByRole("alertdialog");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(queryAlertDialog()).toBeNull());
    await expect(trigger).toHaveFocus();
    await expect(onDelete).not.toHaveBeenCalled();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: "escape-key" }),
    );
  },
};

/** Clicking the backdrop does not close the alert dialog: it requires an explicit answer. */
export const OutsidePress: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Delete project" }));
    await screen.findByRole("alertdialog");

    await userEvent.click(getBackdrop());
    await settle();
    await expect(queryAlertDialog()).not.toBeNull();
    await expect(args.onOpenChange).toHaveBeenCalledTimes(1);
  },
};

/** Cancel closes the alert dialog without running the action, and focus returns to the trigger. */
export const Cancel: Story = {
  play: async ({ args, canvas }) => {
    onDelete.mockClear();
    const trigger = canvas.getByRole("button", { name: "Delete project" });
    await userEvent.click(trigger);
    await screen.findByRole("alertdialog");

    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(queryAlertDialog()).toBeNull());
    await expect(trigger).toHaveFocus();
    await expect(onDelete).not.toHaveBeenCalled();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: "close-press" }),
    );
  },
};

/** The action runs its handler, then closes the alert dialog. */
export const Action: Story = {
  play: async ({ args, canvas }) => {
    onDelete.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "Delete project" }));
    await screen.findByRole("alertdialog");

    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(queryAlertDialog()).toBeNull());
    await expect(onDelete).toHaveBeenCalledOnce();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: "close-press" }),
    );
  },
};

const onArchive = fn();

/** `event.preventDefault()` in the action's `onClick` keeps the alert dialog open. */
export const ActionPreventClose: Story = {
  render: (args) => (
    <AlertDialog.Root {...args}>
      <AlertDialog.Trigger render={<Button>Archive</Button>} />
      <AlertDialog.Content>
        <AlertDialog.Header>
          <AlertDialog.Title>Archive project?</AlertDialog.Title>
          <AlertDialog.Description>You can restore it later.</AlertDialog.Description>
        </AlertDialog.Header>
        <AlertDialog.Footer>
          <AlertDialog.Cancel />
          <AlertDialog.Action
            variant="primary"
            onClick={(event) => {
              event.preventDefault();
              onArchive();
            }}
          >
            Confirm archive
          </AlertDialog.Action>
        </AlertDialog.Footer>
      </AlertDialog.Content>
    </AlertDialog.Root>
  ),
  play: async ({ args, canvas }) => {
    onArchive.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "Archive" }));
    await screen.findByRole("alertdialog", { name: "Archive project?" });

    await userEvent.click(screen.getByRole("button", { name: "Confirm archive" }));
    await settle();
    await expect(onArchive).toHaveBeenCalledOnce();
    await expect(queryAlertDialog()).not.toBeNull();
    await expect(args.onOpenChange).toHaveBeenCalledTimes(1);
  },
};

/** While open, Tab and Shift+Tab cycle through the alert dialog only. */
export const FocusTrap: Story = {
  render: (args) => (
    <div className="flex gap-2">
      <DeleteProjectDialog {...args} />
      <Button variant="secondary">Outside</Button>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Delete project" }));
    await screen.findByRole("alertdialog");
    const cancel = screen.getByRole("button", { name: "Cancel" });
    const action = screen.getByRole("button", { name: "Delete" });
    await waitFor(() => expect(cancel).toHaveFocus());

    await userEvent.tab();
    await expect(action).toHaveFocus();
    await userEvent.tab();
    await expect(cancel).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(action).toHaveFocus();
    await expect(canvas.getByRole("button", { name: "Outside", hidden: true })).not.toHaveFocus();
  },
};

/** Opened from the keyboard and cancelled with Enter, the alert dialog gives focus back to the trigger. */
export const FocusReturn: Story = {
  play: async ({ canvas }) => {
    onDelete.mockClear();
    const trigger = canvas.getByRole("button", { name: "Delete project" });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("alertdialog");
    await waitFor(() => expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus());

    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(queryAlertDialog()).toBeNull());
    await expect(trigger).toHaveFocus();
    await expect(onDelete).not.toHaveBeenCalled();
  },
};

function ControlledAlertDialog(props: AlertDialogRootProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col items-start gap-4">
      <AlertDialog.Root
        {...props}
        open={open}
        onOpenChange={(nextOpen, details) => {
          setOpen(nextOpen);
          props.onOpenChange?.(nextOpen, details);
        }}
      >
        <AlertDialog.Trigger render={<Button variant="danger">Delete project</Button>} />
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>{title}</AlertDialog.Title>
            <AlertDialog.Description>{description}</AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <AlertDialog.Cancel />
            <AlertDialog.Action
              onClick={(event) => {
                // Keep it open, then close it from the parent, as after an async request.
                event.preventDefault();
                setOpen(false);
              }}
            >
              Delete
            </AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
      <p className="text-sm text-fg">The alert dialog is {open ? "open" : "closed"}.</p>
    </div>
  );
}

/**
 * The parent owns the open state through `open` and `onOpenChange`. Here the action
 * prevents the automatic close and closes the alert dialog itself.
 */
export const Controlled: Story = {
  render: (args) => <ControlledAlertDialog {...args} />,
  play: async ({ args, canvas }) => {
    await expect(canvas.getByText("The alert dialog is closed.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Delete project" }));
    await screen.findByRole("alertdialog", { name: title });
    await expect(canvas.getByText("The alert dialog is open.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(queryAlertDialog()).toBeNull());
    await expect(canvas.getByText("The alert dialog is closed.")).toBeVisible();
    // Only the open went through `onOpenChange`: the parent closed it directly.
    await expect(args.onOpenChange).toHaveBeenCalledTimes(1);
  },
};

const onDeleteLocalized = fn();

/** Every text can be replaced, for example to localize the alert dialog. */
export const Localized: Story = {
  render: (args) => (
    <AlertDialog.Root {...args}>
      <AlertDialog.Trigger render={<Button variant="danger">Excluir projeto</Button>} />
      <AlertDialog.Content>
        <AlertDialog.Header>
          <AlertDialog.Title>Excluir projeto?</AlertDialog.Title>
          <AlertDialog.Description>O projeto e os arquivos são excluídos para sempre.</AlertDialog.Description>
        </AlertDialog.Header>
        <AlertDialog.Footer>
          <AlertDialog.Cancel>Cancelar</AlertDialog.Cancel>
          <AlertDialog.Action onClick={onDeleteLocalized}>Excluir</AlertDialog.Action>
        </AlertDialog.Footer>
      </AlertDialog.Content>
    </AlertDialog.Root>
  ),
  play: async ({ canvas }) => {
    onDeleteLocalized.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "Excluir projeto" }));
    const dialog = await screen.findByRole("alertdialog", { name: "Excluir projeto?" });
    await expect(dialog).toHaveAccessibleDescription("O projeto e os arquivos são excluídos para sempre.");
    await expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
    await waitFor(() => expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus());

    await userEvent.click(screen.getByRole("button", { name: "Excluir" }));
    await waitFor(() => expect(queryAlertDialog()).toBeNull());
    await expect(onDeleteLocalized).toHaveBeenCalledOnce();
  },
};

/** `size` sets the maximum width of the panel: `sm` (default) and `md`. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex gap-2">
      {(["sm", "md"] as const).map((size) => (
        <AlertDialog.Root key={size} {...args}>
          <AlertDialog.Trigger render={<Button variant="secondary">{size}</Button>} />
          <AlertDialog.Content size={size}>
            <AlertDialog.Header>
              <AlertDialog.Title>Size {size}</AlertDialog.Title>
              <AlertDialog.Description>The panel is at most this wide.</AlertDialog.Description>
            </AlertDialog.Header>
            <AlertDialog.Footer>
              <AlertDialog.Cancel />
            </AlertDialog.Footer>
          </AlertDialog.Content>
        </AlertDialog.Root>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    // Tailwind's container scale: 24rem and 32rem.
    const widths = { sm: "384px", md: "512px" };
    for (const [size, width] of Object.entries(widths)) {
      await userEvent.click(canvas.getByRole("button", { name: size }));
      const dialog = await screen.findByRole("alertdialog", { name: `Size ${size}` });
      await expect(getComputedStyle(dialog).maxWidth).toBe(width);
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(queryAlertDialog()).toBeNull());
    }
  },
};

/**
 * The panel and the backdrop fade in and out with CSS transitions, which are turned off
 * when the user prefers reduced motion.
 */
export const ReducedMotion: Story = {
  args: { defaultOpen: true },
  play: async () => {
    const dialog = await screen.findByRole("alertdialog");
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
    const dialog = await screen.findByRole("alertdialog");
    await expect(dialog).toHaveAccessibleName(title);
    await waitFor(() => expect(dialog).toBeVisible());
  },
};

/** The computed color of a probe element with `className`, the value a part had before its token. */
function probeColor(className: string) {
  const probe = document.createElement("p");
  probe.className = className;
  document.body.append(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}

/**
 * By default the alert dialog has the spacing, title, description and motion it always had,
 * from the `--mz-dialog-*` component tokens it shares with `Dialog`: 24px of padding, 16px
 * between parts, an 18px title on a 28px line, a 14px muted description on a 20px line and
 * a 200ms fade. Its height is a whole number of pixels: no default leaves a fraction.
 */
export const DefaultTokens: Story = {
  args: { defaultOpen: true },
  play: async () => {
    const dialog = await screen.findByRole("alertdialog");
    const style = getComputedStyle(dialog);
    await expect(style.padding).toBe("24px");
    await expect(style.rowGap).toBe("16px");
    await expect(style.maxWidth).toBe("384px");
    await expect(style.transitionDuration).toBe("0.2s");
    await expect(getComputedStyle(getBackdrop()).transitionDuration).toBe("0.2s");
    const heading = getComputedStyle(screen.getByRole("heading", { name: title }));
    await expect(heading.fontSize).toBe("18px");
    await expect(heading.lineHeight).toBe("28px");
    const text = getComputedStyle(screen.getByText(description));
    await expect(text.fontSize).toBe("14px");
    await expect(text.lineHeight).toBe("20px");
    await expect(text.color).toBe(probeColor("text-fg-muted"));
    await expect(Number.isInteger(dialog.getBoundingClientRect().height)).toBe(true);
  },
};

/** A brand theme for the description and the motion, set here on the panel; a real theme sets it in CSS. */
const brandAlertDialogTokens = {
  "--mz-dialog-description-font-size": "15px",
  "--mz-dialog-description-line-height": "1.5",
  "--mz-dialog-description-color": "var(--mz-color-fg-default)",
  "--mz-dialog-motion-duration": "0ms",
} as CSSProperties;

/**
 * The optional `--mz-dialog-description-font-size`, `-line-height` and `-color` tokens set the
 * description, and `--mz-dialog-motion-duration` the fade (`0ms` turns it off), shared with `Dialog`.
 */
export const ThemedTokens: Story = {
  render: (args) => (
    <AlertDialog.Root {...args}>
      <AlertDialog.Trigger render={<Button variant="danger">Delete project</Button>} />
      <AlertDialog.Content style={brandAlertDialogTokens}>
        <AlertDialog.Header>
          <AlertDialog.Title>{title}</AlertDialog.Title>
          <AlertDialog.Description>{description}</AlertDialog.Description>
        </AlertDialog.Header>
        <AlertDialog.Footer>
          <AlertDialog.Cancel />
          <AlertDialog.Action onClick={onDelete}>Delete</AlertDialog.Action>
        </AlertDialog.Footer>
      </AlertDialog.Content>
    </AlertDialog.Root>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Delete project" }));
    const dialog = await screen.findByRole("alertdialog", { name: title });
    await expect(getComputedStyle(dialog).transitionDuration).toBe("0s");
    const text = getComputedStyle(screen.getByText(description));
    await expect(text.fontSize).toBe("15px");
    await expect(text.lineHeight).toBe("22.5px");
    await expect(text.color).toBe(probeColor("text-fg"));

    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(queryAlertDialog()).toBeNull());
  },
};

/*
 * A theme set in a class of an area that changes semantic tokens. The alert dialog renders into the area
 * through `container`, and its optional `--mz-dialog-*` tokens fall back to these tokens on the panel.
 */
const dialogAreaThemeCss = `
.dialog-area-theme {
  --mz-spacing-base: 0.3125rem;
  --mz-shadow-lg: 6px 6px 0 var(--mz-color-fg-default);
  --mz-font-size-lg: 1.5rem;
  --mz-font-line-height-lg: 1.25;
  --mz-font-size-sm: 1rem;
  --mz-font-line-height-sm: 1.5;
  --mz-color-fg-muted: var(--mz-color-fg-default);
  --mz-motion-duration-normal: 300ms;
}
`;

function AreaThemeAlertDialog(props: AlertDialogRootProps) {
  const [area, setArea] = useState<HTMLDivElement | null>(null);
  return (
    <>
      <style>{dialogAreaThemeCss}</style>
      <div ref={setArea} className="dialog-area-theme" />
      {area && (
        <AlertDialog.Root {...props}>
          <AlertDialog.Content container={area}>
            <AlertDialog.Header>
              <AlertDialog.Title>{title}</AlertDialog.Title>
              <AlertDialog.Description>{description}</AlertDialog.Description>
            </AlertDialog.Header>
            <AlertDialog.Footer>
              <AlertDialog.Cancel />
              <AlertDialog.Action onClick={onDelete}>Delete</AlertDialog.Action>
            </AlertDialog.Footer>
          </AlertDialog.Content>
        </AlertDialog.Root>
      )}
    </>
  );
}

/** A theme in a nested class that changes semantic tokens reaches the alert dialog. */
export const AreaTheme: Story = {
  args: { defaultOpen: true },
  render: (args) => <AreaThemeAlertDialog {...args} />,
  play: async () => {
    const dialog = await screen.findByRole("alertdialog");
    await expect(dialog.closest(".dialog-area-theme")).not.toBeNull();
    const style = getComputedStyle(dialog);
    // A 5px grid: 30px of padding and 20px between the parts.
    await expect(style.paddingLeft).toBe("30px");
    await expect(style.paddingTop).toBe("30px");
    await expect(style.rowGap).toBe("20px");
    await expect(style.boxShadow).toMatch(/6px 6px 0px/);
    const heading = getComputedStyle(screen.getByRole("heading", { name: title }));
    await expect(heading.fontSize).toBe("24px");
    await expect(heading.lineHeight).toBe("30px");
    const text = getComputedStyle(screen.getByText(description));
    await expect(text.fontSize).toBe("16px");
    await expect(text.lineHeight).toBe("24px");
    await expect(text.color).toBe(heading.color);
    await expect(style.transitionDuration).toBe("0.3s");
    await expect(getComputedStyle(getBackdrop()).transitionDuration).toBe("0.3s");
  },
};

/**
 * `initialFocus={true}` moves the focus to the first focusable element instead of
 * Cancel. Here the footer is stacked with the action first, so the action gets the
 * focus. Keep the default (Cancel) for destructive actions: with the focus on the action,
 * Enter confirms right away.
 */
export const InitialFocusFirst: Story = {
  render: (args) => (
    <AlertDialog.Root {...args}>
      <AlertDialog.Trigger render={<Button>Publish</Button>} />
      <AlertDialog.Content initialFocus>
        <AlertDialog.Header>
          <AlertDialog.Title>Publish the product?</AlertDialog.Title>
          <AlertDialog.Description>It shows up in the catalog right away.</AlertDialog.Description>
        </AlertDialog.Header>
        <AlertDialog.Footer layout="stacked">
          <AlertDialog.Action variant="primary">Publish now</AlertDialog.Action>
          <AlertDialog.Cancel />
        </AlertDialog.Footer>
      </AlertDialog.Content>
    </AlertDialog.Root>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Publish" }));
    await screen.findByRole("alertdialog", { name: "Publish the product?" });
    const action = screen.getByRole("button", { name: "Publish now" });
    const cancel = screen.getByRole("button", { name: "Cancel" });
    await waitFor(() => expect(action).toHaveFocus());
    // Stacked: both buttons as wide as the footer, the action above Cancel.
    const footer = (action.parentElement as HTMLElement).getBoundingClientRect();
    await expect(action.getBoundingClientRect().width).toBeCloseTo(footer.width, 0);
    await expect(cancel.getBoundingClientRect().width).toBeCloseTo(footer.width, 0);
    await expect(cancel.getBoundingClientRect().top).toBeGreaterThan(action.getBoundingClientRect().bottom - 1);
    await userEvent.tab();
    await expect(cancel).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(queryAlertDialog()).toBeNull());
  },
};

/** An action that waits for a request and fails the first time, then succeeds. */
function UnpublishDialog(props: AlertDialogRootProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  return (
    <AlertDialog.Root
      {...props}
      open={open}
      onOpenChange={(nextOpen, details) => {
        setOpen(nextOpen);
        if (!nextOpen) setError(null);
        props.onOpenChange?.(nextOpen, details);
      }}
    >
      <AlertDialog.Trigger render={<Button variant="danger">Unpublish</Button>} />
      <AlertDialog.Content>
        <AlertDialog.Header>
          <AlertDialog.Title>Unpublish the product?</AlertDialog.Title>
          <AlertDialog.Description>It leaves the catalog until you publish it again.</AlertDialog.Description>
        </AlertDialog.Header>
        {error != null && (
          <p role="alert" className="text-sm text-danger-text">
            {error}
          </p>
        )}
        <AlertDialog.Footer>
          <AlertDialog.Cancel />
          <AlertDialog.Action
            closeOnClick={false}
            onClick={async () => {
              await new Promise((resolve) => setTimeout(resolve, 10));
              setAttempts((count) => count + 1);
              if (attempts === 0) setError("Could not unpublish. Try again.");
              else setOpen(false);
            }}
          >
            Unpublish now
          </AlertDialog.Action>
        </AlertDialog.Footer>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}

/**
 * `closeOnClick={false}` keeps the alert dialog open after the action runs, for an action
 * that waits for a request: on an error it stays open and shows it, and the parent closes
 * it through `open` when the request succeeds.
 */
export const ActionCloseOnClickFalse: Story = {
  render: (args) => <UnpublishDialog {...args} />,
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Unpublish" });
    await userEvent.click(trigger);
    await screen.findByRole("alertdialog", { name: "Unpublish the product?" });

    await userEvent.click(screen.getByRole("button", { name: "Unpublish now" }));
    await expect(await screen.findByRole("alert")).toHaveTextContent("Could not unpublish. Try again.");
    await settle();
    await expect(queryAlertDialog()).not.toBeNull();
    await expect(args.onOpenChange).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole("button", { name: "Unpublish now" }));
    await waitFor(() => expect(queryAlertDialog()).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};
