import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type CSSProperties, type FormEvent } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { Button } from "../button/Button";
import { Field } from "../field/Field";
import { Radio, type RadioGroupProps } from "./Radio";

const meta = {
  title: "Forms/Radio",
  component: Radio.Group,
  args: {
    name: "plan",
    onValueChange: fn(),
  },
  render: (args: RadioGroupProps) => (
    <Field.Root>
      <Radio.Group {...args}>
        <Radio.GroupLabel>Plan</Radio.GroupLabel>
        <Radio.Item value="free">Free</Radio.Item>
        <Radio.Item value="pro">Pro</Radio.Item>
        <Radio.Item value="team">Team</Radio.Item>
      </Radio.Group>
      <Field.Description>You can change it later.</Field.Description>
    </Field.Root>
  ),
} satisfies Meta<RadioGroupProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Tab enters the group; the arrow keys move the selection between the options. */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    const group = canvas.getByRole("radiogroup", { name: "Plan" });
    await expect(group).toHaveAccessibleDescription("You can change it later.");
    const free = canvas.getByRole("radio", { name: "Free" });
    const pro = canvas.getByRole("radio", { name: "Pro" });
    await expect(free).not.toBeChecked();
    await userEvent.tab();
    await expect(free).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(pro).toHaveFocus();
    await expect(pro).toBeChecked();
    await expect(free).not.toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("pro", expect.anything());
    await userEvent.keyboard("{ArrowUp}");
    await expect(free).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("free", expect.anything());
  },
};

export const Selected: Story = {
  args: { defaultValue: "pro" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: "Pro" })).toBeChecked();
    // Tab lands on the selected option.
    await userEvent.tab();
    await expect(canvas.getByRole("radio", { name: "Pro" })).toHaveFocus();
  },
};

/** Clicking an option's label selects it. */
export const LabelClick: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByText("Team"));
    await expect(canvas.getByRole("radio", { name: "Team" })).toBeChecked();
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);
    await expect(args.onValueChange).toHaveBeenCalledWith("team", expect.anything());
  },
};

/** Hover darkens the border. Hover an option to see it (visual only). */
export const Hover: Story = {
  play: async ({ canvas }) => {
    await userEvent.hover(canvas.getByRole("radio", { name: "Free" }));
  },
};

export const Focus: Story = {
  args: { defaultValue: "free" },
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("radio", { name: "Free" })).toHaveFocus();
  },
};

/** `disabled` on the group (or on `Field.Root`) disables every option. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: "free" },
  play: async ({ args, canvas }) => {
    const free = canvas.getByRole("radio", { name: "Free" });
    const pro = canvas.getByRole("radio", { name: "Pro" });
    await expect(free).toHaveAttribute("aria-disabled", "true");
    await expect(pro).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(pro);
    await expect(pro).not.toBeChecked();
    await expect(free).toBeChecked();
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(free).not.toHaveFocus();
  },
};

/** `disabled` on an option: the arrow keys skip it and the other options stay usable. */
export const DisabledOption: Story = {
  render: (args: RadioGroupProps) => (
    <Field.Root>
      <Radio.Group {...args}>
        <Radio.GroupLabel>Plan</Radio.GroupLabel>
        <Radio.Item value="free">Free</Radio.Item>
        <Radio.Item value="pro" disabled>
          Pro
        </Radio.Item>
        <Radio.Item value="team">Team</Radio.Item>
      </Radio.Group>
    </Field.Root>
  ),
  play: async ({ args, canvas }) => {
    const pro = canvas.getByRole("radio", { name: "Pro" });
    await expect(pro).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(pro);
    await expect(pro).not.toBeChecked();
    await userEvent.tab();
    await expect(canvas.getByRole("radio", { name: "Free" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("radio", { name: "Team" })).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("team", expect.anything());
  },
};

export const Invalid: Story = {
  render: (args: RadioGroupProps) => (
    <Field.Root invalid>
      <Radio.Group {...args}>
        <Radio.GroupLabel>Plan</Radio.GroupLabel>
        <Radio.Item value="free">Free</Radio.Item>
        <Radio.Item value="pro">Pro</Radio.Item>
      </Radio.Group>
      <Field.Error>Choose a plan.</Field.Error>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole("radiogroup", { name: "Plan" });
    await expect(group).toHaveAttribute("aria-invalid", "true");
    await expect(group).toHaveAccessibleDescription("Choose a plan.");
    await expect(canvas.getByRole("radio", { name: "Free" })).toHaveAttribute("data-invalid");
  },
};

/** The same stories in dark mode, so axe also checks the dark colors. */
export const InvalidDark: Story = {
  ...Invalid,
  globals: { theme: "dark" },
  play: async (context) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await Invalid.play?.(context);
  },
};

export const Required: Story = {
  render: (args: RadioGroupProps) => (
    <Field.Root required>
      <Radio.Group {...args}>
        <Radio.GroupLabel>Plan</Radio.GroupLabel>
        <Radio.Item value="free">Free</Radio.Item>
        <Radio.Item value="pro">Pro</Radio.Item>
      </Radio.Group>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    // The visible "*" is hidden from assistive technology.
    const group = canvas.getByRole("radiogroup", { name: "Plan" });
    await expect(group).toHaveAttribute("aria-required", "true");
    await expect(canvas.getByText("*")).toBeVisible();
  },
};

/** Without a visible label, name the group with `aria-label`. A `Field` is optional. */
export const Standalone: Story = {
  render: (args: RadioGroupProps) => (
    <Radio.Group {...args} aria-label="Density" defaultValue="comfortable">
      <Radio.Item value="compact">Compact</Radio.Item>
      <Radio.Item value="comfortable">Comfortable</Radio.Item>
    </Radio.Group>
  ),
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole("radiogroup", { name: "Density" })).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: "Compact" }));
    await expect(canvas.getByRole("radio", { name: "Compact" })).toBeChecked();
    await expect(args.onValueChange).toHaveBeenCalledWith("compact", expect.anything());
  },
};

/** `disabled` on `Field.Root` disables the whole group too. */
export const DisabledField: Story = {
  render: (args: RadioGroupProps) => (
    <Field.Root disabled>
      <Radio.Group {...args} defaultValue="free">
        <Radio.GroupLabel>Plan</Radio.GroupLabel>
        <Radio.Item value="free">Free</Radio.Item>
        <Radio.Item value="pro">Pro</Radio.Item>
      </Radio.Group>
    </Field.Root>
  ),
  play: async ({ args, canvas }) => {
    const group = canvas.getByRole("radiogroup", { name: "Plan" });
    await expect(group).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(canvas.getByRole("radio", { name: "Pro" }));
    await expect(canvas.getByRole("radio", { name: "Free" })).toBeChecked();
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

function ControlledRadio(props: RadioGroupProps) {
  const [value, setValue] = useState("free");
  return (
    <div className="flex flex-col items-start gap-4">
      <Field.Root>
        <Radio.Group
          {...props}
          value={value}
          onValueChange={(next, details) => {
            setValue(next);
            props.onValueChange?.(next, details);
          }}
        >
          <Radio.GroupLabel>Plan</Radio.GroupLabel>
          <Radio.Item value="free">Free</Radio.Item>
          <Radio.Item value="pro">Pro</Radio.Item>
        </Radio.Group>
      </Field.Root>
      <p>Selected: {value}</p>
      <Button variant="secondary" onClick={() => setValue("pro")}>
        Upgrade
      </Button>
    </div>
  );
}

/** The parent owns the value (`value` + `onValueChange`) and can change it from outside. */
export const Controlled: Story = {
  render: (args: RadioGroupProps) => <ControlledRadio {...args} />,
  play: async ({ args, canvas }) => {
    const free = canvas.getByRole("radio", { name: "Free" });
    const pro = canvas.getByRole("radio", { name: "Pro" });
    await expect(free).toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Upgrade" }));
    await expect(pro).toBeChecked();
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(free);
    await expect(free).toBeChecked();
    await expect(canvas.getByText("Selected: free")).toBeVisible();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("free", expect.anything());
  },
};

const onSubmit = fn();

/** Submits the selected option's `value` under `name` with a native form. */
export const FormSubmission: Story = {
  render: (args: RadioGroupProps) => (
    <form
      className="flex flex-col items-start gap-4"
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit(Object.fromEntries(new FormData(event.currentTarget)));
      }}
    >
      <Field.Root>
        <Radio.Group {...args}>
          <Radio.GroupLabel>Plan</Radio.GroupLabel>
          <Radio.Item value="free">Free</Radio.Item>
          <Radio.Item value="pro">Pro</Radio.Item>
        </Radio.Group>
      </Field.Root>
      <Button type="submit">Save</Button>
    </form>
  ),
  play: async ({ canvas }) => {
    onSubmit.mockClear();
    const save = canvas.getByRole("button", { name: "Save" });
    await userEvent.click(save);
    await expect(onSubmit).toHaveBeenLastCalledWith({});
    await userEvent.click(canvas.getByRole("radio", { name: "Pro" }));
    await userEvent.click(save);
    await expect(onSubmit).toHaveBeenLastCalledWith({ plan: "pro" });
  },
};

const plans = [
  { value: "free", name: "Free", description: "One project, community support." },
  { value: "pro", name: "Pro", description: "Unlimited projects and email support." },
  { value: "team", name: "Team", description: "Shared workspaces and roles." },
];

function PlanCards(args: RadioGroupProps) {
  return (
    <Radio.Group {...args} className="max-w-sm">
      <Radio.GroupLabel>Plan</Radio.GroupLabel>
      {plans.map((plan) => (
        <Radio.Item key={plan.value} value={plan.value}>
          <span className="flex flex-col gap-0.5">
            <span className="font-medium">{plan.name}</span>
            <span className="text-fg-muted">{plan.description}</span>
          </span>
        </Radio.Item>
      ))}
    </Radio.Group>
  );
}

/**
 * `variant="card"` makes each option a bordered card, clickable anywhere. The chosen card
 * keeps the filled circle, so the choice does not rest on color alone, and gets a primary
 * border and tint. Keyboard focus rings the whole card.
 */
export const Cards: Story = {
  args: { variant: "card", defaultValue: "pro" },
  render: (args: RadioGroupProps) => <PlanCards {...args} />,
  play: async ({ args, canvas }) => {
    const pro = canvas.getByRole("radio", { name: /^Pro/ });
    const team = canvas.getByRole("radio", { name: /^Team/ });
    const proCard = pro.closest("label")!;
    await expect(pro).toBeChecked();
    await expect(proCard).toHaveClass("has-data-checked:border-primary");
    await expect(getComputedStyle(proCard).borderTopColor).not.toBe(
      getComputedStyle(team.closest("label")!).borderTopColor,
    );

    // A click anywhere on the card, here on its description, chooses the option.
    await userEvent.click(canvas.getByText("Shared workspaces and roles."));
    await expect(team).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("team", expect.anything());

    // Keyboard: the arrow keys move the choice, and the card shows the focus ring.
    await userEvent.keyboard("{ArrowUp}");
    await expect(pro).toHaveFocus();
    await expect(pro).toBeChecked();
    await expect(getComputedStyle(proCard).outlineStyle).toBe("solid");
    await expect(getComputedStyle(pro).outlineStyle).toBe("none");
  },
};

const backgrounds = [
  { value: "pink", name: "Pink", color: "var(--mz-color-red-400)" },
  { value: "yellow", name: "Yellow", color: "var(--mz-color-amber-300)" },
  { value: "green", name: "Green", color: "var(--mz-color-green-300)" },
  { value: "blue", name: "Blue", color: "var(--mz-color-blue-300)" },
];

function BackgroundPicker(args: RadioGroupProps) {
  const [value, setValue] = useState("auto");
  const color = backgrounds.find((background) => background.value === value)?.color;
  return (
    <div className="flex flex-wrap items-start gap-6">
      <Radio.Group
        {...args}
        value={value}
        onValueChange={(next, details) => {
          setValue(next as string);
          args.onValueChange?.(next, details);
        }}
        className="grid max-w-md grid-cols-2 sm:grid-cols-3"
      >
        <Radio.GroupLabel className="col-span-full">Photo background</Radio.GroupLabel>
        <Radio.Item value="auto">Automatic</Radio.Item>
        {backgrounds.map((background) => (
          <Radio.Item key={background.value} value={background.value}>
            <span
              aria-hidden="true"
              data-testid={`swatch-${background.value}`}
              className="size-5 shrink-0 rounded-full border border-border"
              style={{ backgroundColor: background.color }}
            />
            {background.name}
          </Radio.Item>
        ))}
      </Radio.Group>
      <div
        data-testid="preview"
        aria-hidden="true"
        className="size-32 rounded-md border border-border bg-muted"
        style={color ? { backgroundColor: color } : undefined}
      />
    </div>
  );
}

/**
 * A color choice with swatches, in a grid of cards beside a preview. The swatch is
 * decoration (`aria-hidden`): the option is named by its text, and the chosen one is
 * marked by the filled circle and the border, not only by the swatch color.
 */
export const ColorSwatches: Story = {
  args: { variant: "card", name: "background" },
  render: (args: RadioGroupProps) => <BackgroundPicker {...args} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radiogroup", { name: "Photo background" })).toBeInTheDocument();
    await expect(canvas.getAllByRole("radio")).toHaveLength(5);
    await expect(canvas.getByRole("radio", { name: "Automatic" })).toBeChecked();

    // A click on the swatch chooses its option.
    await userEvent.click(canvas.getByTestId("swatch-pink"));
    await expect(canvas.getByRole("radio", { name: "Pink" })).toBeChecked();
    await expect(canvas.getByTestId("preview").style.backgroundColor).not.toBe("");
  },
};

/** The cards in dark mode, with the semantic tokens' dark values. */
export const CardsDark: Story = {
  args: { variant: "card", defaultValue: "pro" },
  globals: { theme: "dark" },
  render: (args: RadioGroupProps) => (
    <div className="bg-canvas p-4">
      <PlanCards {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    await expect(canvas.getByRole("radio", { name: /^Pro/ })).toBeChecked();
  },
};

/**
 * Com bordas grossas, o tema engrossa e afasta o anel de foco (`--mz-focus-ring-width` e
 * `--mz-focus-ring-offset`), e o cartão segue os tokens como os outros controles.
 */
export const CardsFocusRingTokens: Story = {
  args: { variant: "card", defaultValue: "pro" },
  render: (args: RadioGroupProps) => (
    <div style={{ "--mz-focus-ring-width": "3px", "--mz-focus-ring-offset": "3px" } as CSSProperties}>
      <PlanCards {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const pro = canvas.getByRole("radio", { name: /^Pro/ });
    await userEvent.tab();
    await expect(pro).toHaveFocus();
    const card = getComputedStyle(pro.closest("label")!);
    await expect(card.outlineStyle).toBe("solid");
    await expect(card.outlineWidth).toBe("3px");
    await expect(card.outlineOffset).toBe("3px");
  },
};

const photoBackgrounds = [
  { value: "white", name: "White", color: "var(--mz-color-bg-surface)" },
  { value: "sand", name: "Sand", color: "var(--mz-color-amber-300)" },
  { value: "pink", name: "Pink", color: "var(--mz-color-red-300)" },
  { value: "blue", name: "Blue", color: "var(--mz-color-blue-300)" },
];

function BackgroundPills(args: RadioGroupProps) {
  return (
    <Radio.Group {...args} className="max-w-md">
      <Radio.GroupLabel>Photo background</Radio.GroupLabel>
      {photoBackgrounds.map((background) => (
        <Radio.Item key={background.value} value={background.value}>
          <span
            aria-hidden="true"
            data-testid={`pill-swatch-${background.value}`}
            className="size-4 shrink-0 rounded-full border border-border-strong"
            style={{ backgroundColor: background.color }}
          />
          {background.name}
        </Radio.Item>
      ))}
    </Radio.Group>
  );
}

/**
 * `variant="pill"`: cada opção é uma pílula sem a bolinha do rádio, numa linha que quebra.
 * A escolhida fica preenchida com `--mz-radio-pill-checked-bg` e o texto em
 * `--mz-radio-pill-checked-fg` (por padrão, a cor primária). A bolinha continua sendo o
 * rádio focável, escondida: Tab entra no grupo, as setas trocam a escolha e o anel de foco
 * contorna a pílula inteira.
 */
export const Pills: Story = {
  args: { variant: "pill", name: "background", defaultValue: "white" },
  render: (args: RadioGroupProps) => <BackgroundPills {...args} />,
  play: async ({ args, canvas }) => {
    const white = canvas.getByRole("radio", { name: "White" });
    const sand = canvas.getByRole("radio", { name: "Sand" });
    const whitePill = white.closest("label")!;
    const sandPill = sand.closest("label")!;
    await expect(white).toBeChecked();
    // No visible circle: the radio is visually hidden, and the pill is the target.
    await expect(white).toHaveClass("sr-only");
    await expect(getComputedStyle(whitePill).borderTopLeftRadius).not.toBe("0px");
    await expect(getComputedStyle(whitePill).backgroundColor).not.toBe(getComputedStyle(sandPill).backgroundColor);

    // A click on the swatch chooses its option.
    await userEvent.click(canvas.getByTestId("pill-swatch-pink"));
    await expect(canvas.getByRole("radio", { name: "Pink" })).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("pink", expect.anything());

    // Keyboard: the arrow keys move the choice, and the pill shows the focus ring.
    await userEvent.keyboard("{ArrowLeft}");
    await expect(sand).toHaveFocus();
    await expect(sand).toBeChecked();
    await expect(getComputedStyle(sandPill).outlineStyle).toBe("solid");
  },
};

/**
 * Um tema muda o preenchimento da pílula escolhida só pelos tokens, por exemplo tinta com
 * letra clara (`--mz-color-fg-default` e `--mz-color-bg-surface`), nos dois modos.
 */
export const PillsThemed: Story = {
  args: { variant: "pill", name: "background", defaultValue: "sand" },
  render: (args: RadioGroupProps) => (
    <div
      style={
        {
          "--mz-radio-pill-checked-bg": "var(--mz-color-fg-default)",
          "--mz-radio-pill-checked-fg": "var(--mz-color-bg-surface)",
          "--mz-border-width-control": "3px",
        } as CSSProperties
      }
    >
      <BackgroundPills {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const sandPill = canvas.getByRole("radio", { name: "Sand" }).closest("label")!;
    const fg = getComputedStyle(canvas.getByRole("radiogroup")).color;
    await expect(getComputedStyle(sandPill).backgroundColor).toBe(fg);
    await expect(getComputedStyle(sandPill).borderTopWidth).toBe("3px");
  },
};

/** As pílulas no modo escuro, com os valores escuros dos tokens semânticos. */
export const PillsDark: Story = {
  args: { variant: "pill", name: "background", defaultValue: "sand" },
  globals: { theme: "dark" },
  render: (args: RadioGroupProps) => (
    <div className="bg-canvas p-4">
      <BackgroundPills {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    await expect(canvas.getByRole("radio", { name: "Sand" })).toBeChecked();
  },
};

/**
 * A theme set in a class of an area that changes the primary color pair. The pill's checked tokens are
 * optional and fall back to `--mz-color-primary-default` and `--mz-color-primary-fg` on the pill
 * itself, so the checked option follows the area.
 */
export const PillsAreaTheme: Story = {
  args: { variant: "pill", name: "background", defaultValue: "sand" },
  render: (args: RadioGroupProps) => (
    <>
      <style>{`.radio-area-theme {
  --mz-color-primary-default: var(--mz-color-danger-default);
  --mz-color-primary-fg: var(--mz-color-danger-fg);
}`}</style>
      <div className="radio-area-theme">
        <BackgroundPills {...args} />
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const sandPill = canvas.getByRole("radio", { name: "Sand" }).closest("label")!;
    const colorOf = (token: string) => {
      const probe = document.createElement("span");
      probe.style.color = `var(${token})`;
      document.body.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    };
    const danger = colorOf("--mz-color-danger-default");
    await expect(danger).not.toBe(colorOf("--mz-color-primary-default"));
    // The pill animates its colors (transition-colors) when it becomes checked.
    await waitFor(() => expect(getComputedStyle(sandPill).backgroundColor).toBe(danger));
    await expect(getComputedStyle(sandPill).borderTopColor).toBe(danger);
    await expect(getComputedStyle(sandPill).color).toBe(colorOf("--mz-color-danger-fg"));
  },
};
