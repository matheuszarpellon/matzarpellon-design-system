import type { Meta, StoryObj } from "@storybook/react-vite";
import { type CSSProperties, useState, type FormEvent } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { Button } from "../button/Button";
import { reducedMotionDeclarations } from "../../test/reducedMotion";
import { Field } from "../field/Field";
import { Switch, type SwitchProps } from "./Switch";

const meta = {
  title: "Forms/Switch",
  component: Switch,
  args: {
    name: "notifications",
    onCheckedChange: fn(),
  },
  render: (args) => (
    <Field.Root>
      <Field.Label>
        <Switch {...args} />
        Notifications
      </Field.Label>
      <Field.Description>Takes effect right away.</Field.Description>
    </Field.Root>
  ),
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Wrap the switch in `Field.Label` to name it; `Field.Description` describes it. */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    const toggle = canvas.getByRole("switch", { name: "Notifications" });
    await expect(toggle).not.toBeChecked();
    await expect(toggle).toHaveAccessibleDescription("Takes effect right away.");
    await userEvent.tab();
    await expect(toggle).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(toggle).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(true, expect.anything());
    await userEvent.keyboard(" ");
    await expect(toggle).not.toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(false, expect.anything());
  },
};

export const Checked: Story = {
  args: { defaultChecked: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("switch", { name: "Notifications" })).toBeChecked();
  },
};

/** Clicking the label text toggles the switch. */
export const LabelClick: Story = {
  play: async ({ args, canvas }) => {
    const toggle = canvas.getByRole("switch", { name: "Notifications" });
    await userEvent.click(canvas.getByText("Notifications"));
    await expect(toggle).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(1);
  },
};

/** Hover darkens the border. Hover the switch to see it (visual only). */
export const Hover: Story = {
  play: async ({ canvas }) => {
    await userEvent.hover(canvas.getByRole("switch", { name: "Notifications" }));
  },
};

export const Focus: Story = {
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("switch", { name: "Notifications" })).toHaveFocus();
  },
};

export const Invalid: Story = {
  render: (args) => (
    <Field.Root invalid>
      <Field.Label>
        <Switch {...args} name="sync" />
        Sync over mobile data
      </Field.Label>
      <Field.Error>Sync needs a Wi-Fi connection first.</Field.Error>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("switch", { name: "Sync over mobile data" });
    await expect(toggle).toBeInvalid();
    await expect(toggle).toHaveAccessibleDescription("Sync needs a Wi-Fi connection first.");
  },
};

export const Disabled: Story = {
  args: { defaultChecked: true },
  render: (args) => (
    <Field.Root disabled>
      <Field.Label>
        <Switch {...args} />
        Notifications
      </Field.Label>
    </Field.Root>
  ),
  play: async ({ args, canvas }) => {
    const toggle = canvas.getByRole("switch", { name: "Notifications" });
    // A `<span role="switch">` is disabled through `aria-disabled`.
    await expect(toggle).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
    await expect(args.onCheckedChange).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(toggle).not.toHaveFocus();
  },
};

/** Measures the track, its thumb and the invisible touch target, in pixels. */
function measure(toggle: HTMLElement) {
  const track = toggle.getBoundingClientRect();
  const thumb = toggle.firstElementChild!.getBoundingClientRect();
  return {
    width: track.width,
    height: track.height,
    thumb: thumb.width,
    // Distance from the track's left edge to the thumb's: 3 (border + padding) when off.
    thumbOffset: thumb.left - track.left,
    touchHeight: Number.parseFloat(getComputedStyle(toggle, "::before").height),
  };
}

/**
 * `md` (default) has a 20×36 track; `lg` has a 26×44 track for touch screens. Both keep
 * the visible size and get a taller invisible touch target: 24px and 44px high.
 */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col items-start gap-4">
      <Switch {...args} size="md" aria-label="Medium" />
      <Switch {...args} size="lg" aria-label="Large" />
      <Switch {...args} size="lg" defaultChecked aria-label="Large, on" />
    </div>
  ),
  play: async ({ canvas }) => {
    const medium = canvas.getByRole("switch", { name: "Medium" });
    await expect(measure(medium)).toEqual({ width: 36, height: 20, thumb: 14, thumbOffset: 3, touchHeight: 24 });

    const large = canvas.getByRole("switch", { name: "Large" });
    await expect(large).not.toBeChecked();
    await expect(measure(large)).toEqual({ width: 44, height: 26, thumb: 20, thumbOffset: 3, touchHeight: 44 });

    // On, the thumb sits against the far edge: 44 - 3 - 20 = 21.
    const largeOn = canvas.getByRole("switch", { name: "Large, on" });
    await expect(largeOn).toBeChecked();
    await expect(measure(largeOn)).toEqual({ width: 44, height: 26, thumb: 20, thumbOffset: 21, touchHeight: 44 });
  },
};

/**
 * A theme with thicker control borders (`--mz-border-width-control`) keeps the thumb
 * inside the track: it shrinks to the inner height and still travels to the far edge.
 */
export const ThickBorder: Story = {
  render: (args) => (
    <div className="flex flex-col items-start gap-4" style={{ "--mz-border-width-control": "3px" } as CSSProperties}>
      <Switch {...args} size="lg" aria-label="Large" />
      <Switch {...args} size="lg" defaultChecked aria-label="Large, on" />
    </div>
  ),
  play: async ({ canvas }) => {
    // Inner height 26 - 2 × (3 + 2) = 16; off, the thumb starts after border and padding.
    const large = canvas.getByRole("switch", { name: "Large" });
    await expect(measure(large)).toEqual({ width: 44, height: 26, thumb: 16, thumbOffset: 5, touchHeight: 44 });
    // On, it sits against the far edge: 44 - 5 - 16 = 23.
    const largeOn = canvas.getByRole("switch", { name: "Large, on" });
    await expect(measure(largeOn)).toEqual({ width: 44, height: 26, thumb: 16, thumbOffset: 23, touchHeight: 44 });
  },
};

/** The large switch toggles with the keyboard like the default one. */
export const LargeKeyboard: Story = {
  args: { size: "lg" },
  play: async ({ args, canvas }) => {
    const toggle = canvas.getByRole("switch", { name: "Notifications" });
    await userEvent.tab();
    await expect(toggle).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(toggle).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(true, expect.anything());
    // The thumb slides to the far edge once the transition ends.
    await waitFor(() => expect(measure(toggle).thumbOffset).toBe(21));
  },
};

/** The thumb slides between the ends, but not under reduced motion. */
export const ReducedMotion: Story = {
  play: async ({ canvas }) => {
    const thumb = canvas.getByRole("switch", { name: "Notifications" }).firstElementChild!;
    await expect(getComputedStyle(thumb).transitionProperty).not.toBe("none");
    await expect(reducedMotionDeclarations(thumb)["transition-property"]).toBe("none");
  },
};

/** Without a `Field`, name the switch with `aria-label` (or a native `<label>`). */
export const Standalone: Story = {
  render: (args) => <Switch {...args} aria-label="Dark mode" />,
  play: async ({ args, canvas }) => {
    const toggle = canvas.getByRole("switch", { name: "Dark mode" });
    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
  },
};

function ControlledSwitch(props: SwitchProps) {
  const [on, setOn] = useState(false);
  return (
    <Field.Root>
      <Field.Label>
        <Switch
          {...props}
          name="wifi"
          checked={on}
          onCheckedChange={(checked, details) => {
            setOn(checked);
            props.onCheckedChange?.(checked, details);
          }}
        />
        Wi-Fi
      </Field.Label>
      <Field.Description>Wi-Fi is {on ? "on" : "off"}.</Field.Description>
    </Field.Root>
  );
}

/** The parent owns the state and reacts to each change immediately. */
export const Controlled: Story = {
  render: (args) => <ControlledSwitch {...args} />,
  play: async ({ args, canvas }) => {
    const toggle = canvas.getByRole("switch", { name: "Wi-Fi" });
    await expect(toggle).toHaveAccessibleDescription("Wi-Fi is off.");
    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
    await expect(toggle).toHaveAccessibleDescription("Wi-Fi is on.");
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(1);
  },
};

const onSubmit = fn();

/** Submits `value` (default "on") under `name` with a native form when on. */
export const FormSubmission: Story = {
  render: (args) => (
    <form
      className="flex flex-col items-start gap-4"
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit(Object.fromEntries(new FormData(event.currentTarget)));
      }}
    >
      <Field.Root>
        <Field.Label>
          <Switch {...args} value="enabled" />
          Notifications
        </Field.Label>
      </Field.Root>
      <Button type="submit">Save</Button>
    </form>
  ),
  play: async ({ canvas }) => {
    onSubmit.mockClear();
    const save = canvas.getByRole("button", { name: "Save" });
    await userEvent.click(save);
    await expect(onSubmit).toHaveBeenLastCalledWith({});
    await userEvent.click(canvas.getByRole("switch", { name: "Notifications" }));
    await userEvent.click(save);
    await expect(onSubmit).toHaveBeenLastCalledWith({ notifications: "enabled" });
  },
};
