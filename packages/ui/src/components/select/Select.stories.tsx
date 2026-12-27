import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type CSSProperties, type FormEvent } from "react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import { Button } from "../button/Button";
import { Field } from "../field/Field";
import { reducedMotionDeclarations } from "../../test/reducedMotion";
import { Select, type SelectRootProps, type SelectTriggerProps } from "./Select";

const fruits = { apple: "Apple", banana: "Banana", cherry: "Cherry", grape: "Grape" };
const sizes = ["sm", "md", "lg"] as const satisfies SelectTriggerProps["size"][];

function FruitOptions({ disabled }: { disabled?: string }) {
  return Object.entries(fruits).map(([value, label]) => (
    <Select.Item key={value} value={value} disabled={value === disabled}>
      {label}
    </Select.Item>
  ));
}

const meta = {
  title: "Forms/Select",
  component: Select.Root,
  args: {
    name: "fruit",
    items: fruits,
    onValueChange: fn(),
    onOpenChange: fn(),
  },
  render: (args) => (
    <Field.Root className="w-72">
      <Field.Label>Fruit</Field.Label>
      <Select.Root {...args}>
        <Select.Trigger>
          <Select.Value placeholder="Choose a fruit" />
        </Select.Trigger>
        <Select.Content>
          <FruitOptions />
        </Select.Content>
      </Select.Root>
      <Field.Description>Used for the weekly box.</Field.Description>
    </Field.Root>
  ),
} satisfies Meta<SelectRootProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The list renders in a portal, outside the story canvas. */
function queryListbox() {
  return screen.queryByRole("listbox");
}

/** The animated, positioned box around the listbox. */
function popupOf(listbox: HTMLElement) {
  return listbox.closest<HTMLElement>("[data-side]")!;
}

/** Clicking the trigger opens the list; clicking an option selects it and closes the list. */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Fruit" });
    await expect(trigger).toHaveAccessibleDescription("Used for the weekly box.");
    await expect(trigger).toHaveTextContent("Choose a fruit");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(trigger);
    const listbox = await screen.findByRole("listbox");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    // The positioner sits on the popover layer (`--mz-z-index-popover`), above a Dialog.
    const layer = getComputedStyle(document.documentElement).getPropertyValue("--mz-z-index-popover").trim();
    await expect(getComputedStyle(popupOf(listbox).parentElement!).zIndex).toBe(layer);

    await userEvent.click(screen.getByRole("option", { name: "Banana" }));
    await waitFor(() => expect(queryListbox()).toBeNull());
    await expect(trigger).toHaveTextContent("Banana");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("banana", expect.anything());
  },
};

/**
 * The keyboard opens the list, the arrows move between options, typing jumps to the
 * option that starts with the typed text, Enter selects and Escape closes. The focus
 * returns to the trigger each time.
 */
export const KeyboardAndTypeahead: Story = {
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Fruit" });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();

    await userEvent.keyboard("{ArrowDown}");
    await screen.findByRole("listbox");
    await waitFor(() => expect(screen.getByRole("option", { name: "Apple" })).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await expect(screen.getByRole("option", { name: "Banana" })).toHaveFocus();

    await userEvent.keyboard("g");
    await waitFor(() => expect(screen.getByRole("option", { name: "Grape" })).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(queryListbox()).toBeNull());
    await expect(trigger).toHaveTextContent("Grape");
    await expect(trigger).toHaveFocus();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("grape", expect.anything());

    // Reopening highlights the selected option; Escape closes without changing the value.
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(screen.getByRole("option", { name: "Grape" })).toHaveFocus());
    await expect(screen.getByRole("option", { name: "Grape" })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowUp}{Escape}");
    await waitFor(() => expect(queryListbox()).toBeNull());
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveTextContent("Grape");
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: "escape-key" }),
    );
  },
};

/** `defaultValue` sets the first selection; the selected option shows a check. */
export const DefaultValue: Story = {
  args: { defaultValue: "cherry" },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Fruit" });
    await expect(trigger).toHaveTextContent("Cherry");
    await userEvent.click(trigger);
    const cherry = await screen.findByRole("option", { name: "Cherry" });
    await expect(cherry).toHaveAttribute("aria-selected", "true");
    await waitFor(() => expect(cherry.querySelector("svg")).toBeVisible());
    await expect(screen.getByRole("option", { name: "Apple" }).querySelector("svg")).toBeNull();
  },
};

function ControlledSelect(props: SelectRootProps) {
  const [value, setValue] = useState<string | null>("apple");
  return (
    <Field.Root className="w-72">
      <Field.Label>Fruit</Field.Label>
      <Select.Root
        {...props}
        value={value}
        onValueChange={(next, details) => {
          setValue(next);
          props.onValueChange?.(next, details);
        }}
      >
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Content>
          <FruitOptions />
        </Select.Content>
      </Select.Root>
      <Field.Description>Saved as: {value ?? "—"}</Field.Description>
    </Field.Root>
  );
}

/** The parent owns the value through `value` and `onValueChange`. */
export const Controlled: Story = {
  render: (args) => <ControlledSelect {...args} />,
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Fruit" });
    await expect(trigger).toHaveAccessibleDescription("Saved as: apple");
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("option", { name: "Cherry" }));
    await waitFor(() => expect(trigger).toHaveAccessibleDescription("Saved as: cherry"));
    await expect(trigger).toHaveTextContent("Cherry");
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);
    await expect(args.onValueChange).toHaveBeenLastCalledWith("cherry", expect.anything());
  },
};

const produce = {
  apple: "Apple",
  banana: "Banana",
  carrot: "Carrot",
  potato: "Potato",
};

/** `Select.Group` and `Select.GroupLabel` group related options; `Select.Separator` splits the groups. */
export const GroupsAndSeparators: Story = {
  args: { items: produce, name: "produce" },
  render: (args) => (
    <Field.Root className="w-72">
      <Field.Label>Produce</Field.Label>
      <Select.Root {...args}>
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Content>
          <Select.Group>
            <Select.GroupLabel>Fruits</Select.GroupLabel>
            <Select.Item value="apple">Apple</Select.Item>
            <Select.Item value="banana">Banana</Select.Item>
          </Select.Group>
          <Select.Separator />
          <Select.Group>
            <Select.GroupLabel>Vegetables</Select.GroupLabel>
            <Select.Item value="carrot">Carrot</Select.Item>
            <Select.Item value="potato">Potato</Select.Item>
          </Select.Group>
        </Select.Content>
      </Select.Root>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Produce" });
    await expect(trigger).toHaveTextContent("Select an option");
    await userEvent.click(trigger);
    const vegetables = await screen.findByRole("group", { name: "Vegetables" });
    await expect(vegetables).toContainElement(screen.getByRole("option", { name: "Carrot" }));
    await expect(screen.getByRole("group", { name: "Fruits" })).toContainElement(
      screen.getByRole("option", { name: "Apple" }),
    );
    // A listbox only holds options and groups, so the separator is visual only.
    const separator = vegetables.previousElementSibling!;
    await expect(separator).toHaveAttribute("role", "presentation");
    await waitFor(() => expect(separator).toBeVisible());
  },
};

/**
 * A disabled option cannot be chosen. The arrows still reach it, so screen reader
 * users hear that it exists and is unavailable (`aria-disabled`).
 */
export const DisabledItem: Story = {
  render: (args) => (
    <Field.Root className="w-72">
      <Field.Label>Fruit</Field.Label>
      <Select.Root {...args}>
        <Select.Trigger>
          <Select.Value placeholder="Choose a fruit" />
        </Select.Trigger>
        <Select.Content>
          <FruitOptions disabled="banana" />
        </Select.Content>
      </Select.Root>
    </Field.Root>
  ),
  play: async ({ args, canvas }) => {
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    const banana = await screen.findByRole("option", { name: "Banana" });
    await expect(banana).toHaveAttribute("aria-disabled", "true");
    await waitFor(() => expect(screen.getByRole("option", { name: "Apple" })).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await expect(banana).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(screen.getByRole("listbox")).toBeVisible();
    await userEvent.keyboard("{ArrowDown}");
    await expect(screen.getByRole("option", { name: "Cherry" })).toHaveFocus();

    await userEvent.click(banana);
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await expect(canvas.getByRole("combobox", { name: "Fruit" })).toHaveTextContent("Choose a fruit");
  },
};

/**
 * Inside a `Field.Root`, the trigger is named by the label and described by the
 * description and the error, and announces `required` and `invalid`.
 */
export const InField: Story = {
  render: (args) => (
    <Field.Root required invalid className="w-72">
      <Field.Label>Fruit</Field.Label>
      <Select.Root {...args}>
        <Select.Trigger>
          <Select.Value placeholder="Choose a fruit" />
        </Select.Trigger>
        <Select.Content>
          <FruitOptions />
        </Select.Content>
      </Select.Root>
      <Field.Description>Used for the weekly box.</Field.Description>
      <Field.Error>Choose a fruit.</Field.Error>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    // The visible "*" is hidden from assistive technology: the name stays "Fruit".
    const trigger = canvas.getByRole("combobox", { name: "Fruit" });
    await expect(trigger).toHaveAccessibleDescription("Used for the weekly box. Choose a fruit.");
    await expect(trigger).toHaveAttribute("aria-required", "true");
    await expect(trigger).toHaveAttribute("aria-invalid", "true");
    await expect(trigger).toHaveAttribute("data-invalid");
  },
};

/** `invalid` on `Field.Root` styles the trigger as invalid and shows the error. */
export const Invalid: Story = {
  args: { defaultValue: "grape" },
  render: (args) => (
    <Field.Root invalid className="w-72">
      <Field.Label>Fruit</Field.Label>
      <Select.Root {...args}>
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Content>
          <FruitOptions />
        </Select.Content>
      </Select.Root>
      <Field.Error>Grapes are out of season.</Field.Error>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Fruit" });
    await expect(trigger).toHaveAttribute("aria-invalid", "true");
    await expect(trigger).toHaveAccessibleDescription("Grapes are out of season.");
  },
};

/** `disabled` on `Field.Root` (or on `Select.Root`) disables the trigger and takes it out of the Tab order. */
export const Disabled: Story = {
  args: { defaultValue: "apple" },
  render: (args) => (
    <Field.Root disabled className="w-72">
      <Field.Label>Fruit</Field.Label>
      <Select.Root {...args}>
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Content>
          <FruitOptions />
        </Select.Content>
      </Select.Root>
    </Field.Root>
  ),
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Fruit" });
    await expect(trigger).toBeDisabled();
    await userEvent.tab();
    await expect(trigger).not.toHaveFocus();
    await userEvent.click(trigger, { pointerEventsCheck: 0 });
    await expect(queryListbox()).toBeNull();
    await expect(args.onOpenChange).not.toHaveBeenCalled();
  },
};

/** The trigger heights match `Input` and `Button`. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex w-72 flex-col gap-4">
      {sizes.map((size) => (
        <Field.Root key={size}>
          <Field.Label>Size {size}</Field.Label>
          <Select.Root {...args}>
            <Select.Trigger size={size}>
              <Select.Value placeholder="Choose a fruit" />
            </Select.Trigger>
            <Select.Content>
              <FruitOptions />
            </Select.Content>
          </Select.Root>
        </Field.Root>
      ))}
    </div>
  ),
};

const months = { "2026-10": "October 2026", "2026-11": "November 2026", "2026-12": "December 2026" };
const cards = { all: "All cards", blue: "Blue card", gold: "Gold card" };

/**
 * `variant="pill"`: a rounded trigger only as wide as its value, for compact filters.
 * It behaves like any other select.
 */
export const Pill: Story = {
  args: { name: undefined, items: undefined },
  render: (args) => (
    <div className="flex w-96 flex-wrap items-center gap-2">
      <Select.Root {...args} items={months} defaultValue="2026-12">
        <Select.Trigger variant="pill" size="sm" aria-label="Month">
          <Select.Value />
        </Select.Trigger>
        <Select.Content>
          {Object.entries(months).map(([value, label]) => (
            <Select.Item key={value} value={value}>
              {label}
            </Select.Item>
          ))}
        </Select.Content>
      </Select.Root>
      <Select.Root items={cards} defaultValue="all">
        <Select.Trigger variant="pill" size="sm" aria-label="Card">
          <Select.Value />
        </Select.Trigger>
        <Select.Content>
          {Object.entries(cards).map(([value, label]) => (
            <Select.Item key={value} value={value}>
              {label}
            </Select.Item>
          ))}
        </Select.Content>
      </Select.Root>
    </div>
  ),
  play: async ({ args, canvas }) => {
    const month = canvas.getByRole("combobox", { name: "Month" });
    await expect(month).toHaveTextContent("December 2026");
    await expect(month).toHaveClass("rounded-full");
    await expect(month).not.toHaveClass("rounded-md");
    // As wide as its value, not as its container.
    const container = month.parentElement!.getBoundingClientRect().width;
    await expect(month.getBoundingClientRect().width).toBeLessThan(container / 2);

    month.focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("listbox");
    await userEvent.keyboard("{ArrowUp}{Enter}");
    await waitFor(() => expect(queryListbox()).toBeNull());
    await expect(month).toHaveTextContent("November 2026");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("2026-11", expect.anything());
    await expect(month).toHaveFocus();
  },
};

/** The pill triggers in dark mode, so axe also checks the dark colors. */
export const PillDarkMode: Story = {
  ...Pill,
  globals: { theme: "dark" },
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await expect(canvas.getByRole("combobox", { name: "Card" })).toHaveTextContent("All cards");
  },
};

/** Without `variant`, the trigger keeps the `Input` look and fills its container. */
export const DefaultVariantUnchanged: Story = {
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Fruit" });
    await expect(trigger).toHaveClass("rounded-[var(--mz-control-radius,var(--mz-radius-md))]", "w-full");
    // `--mz-control-radius` defaults to `--mz-radius-md` (6px).
    await expect(getComputedStyle(trigger).borderTopLeftRadius).toBe("6px");
    await expect(trigger).not.toHaveClass("rounded-full");
  },
};

const onSubmit = fn();

/** Submits the selected value with a native form, through `name`. */
export const FormSubmission: Story = {
  render: (args) => (
    <form
      className="flex w-72 flex-col gap-4"
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit(Object.fromEntries(new FormData(event.currentTarget)));
      }}
    >
      <Field.Root>
        <Field.Label>Fruit</Field.Label>
        <Select.Root {...args}>
          <Select.Trigger>
            <Select.Value placeholder="Choose a fruit" />
          </Select.Trigger>
          <Select.Content>
            <FruitOptions />
          </Select.Content>
        </Select.Root>
      </Field.Root>
      <Button type="submit">Order</Button>
    </form>
  ),
  play: async ({ canvas }) => {
    onSubmit.mockClear();
    await userEvent.click(canvas.getByRole("combobox", { name: "Fruit" }));
    await userEvent.click(await screen.findByRole("option", { name: "Cherry" }));
    await waitFor(() => expect(queryListbox()).toBeNull());
    await userEvent.click(canvas.getByRole("button", { name: "Order" }));
    await expect(onSubmit).toHaveBeenCalledWith({ fruit: "cherry" });
  },
};

/** Near the bottom edge, the list asked for `side="bottom"` flips to the top to stay visible. */
export const FlipsNearEdge: Story = {
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <div className="flex h-screen items-end p-2">
      <Field.Root className="w-72">
        <Field.Label>Fruit</Field.Label>
        <Select.Root {...args}>
          <Select.Trigger>
            <Select.Value placeholder="Choose a fruit" />
          </Select.Trigger>
          <Select.Content side="bottom">
            <FruitOptions />
          </Select.Content>
        </Select.Root>
      </Field.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Fruit" }));
    const listbox = await screen.findByRole("listbox");
    await waitFor(() => expect(popupOf(listbox)).toHaveAttribute("data-side", "top"));
  },
};

/**
 * The list fades and scales in and out with CSS transitions, which are turned off when
 * the user prefers reduced motion.
 */
export const ReducedMotion: Story = {
  args: { defaultOpen: true },
  play: async () => {
    const popup = popupOf(await screen.findByRole("listbox"));
    await expect(getComputedStyle(popup).transitionProperty).not.toBe("none");
    await expect(reducedMotionDeclarations(popup)).toMatchObject({ "transition-property": "none" });
  },
};

/** The trigger and the open list in dark mode. */
export const DarkMode: Story = {
  globals: { theme: "dark" },
  args: { defaultOpen: true, defaultValue: "banana" },
  play: async () => {
    await expect(await screen.findByRole("option", { name: "Banana" })).toHaveAttribute("aria-selected", "true");
  },
};

/**
 * Sem `size`, o gatilho tem o tamanho `md`: a mesma altura (40px), o mesmo texto e o mesmo
 * espaçamento lateral do `size="md"` explícito.
 */
export const WithoutSize: Story = {
  render: (args) => (
    <div className="flex w-72 flex-col gap-4">
      {(["Default size", "Medium size"] as const).map((label) => (
        <Field.Root key={label}>
          <Field.Label>{label}</Field.Label>
          <Select.Root {...args}>
            <Select.Trigger size={label === "Medium size" ? "md" : undefined}>
              <Select.Value placeholder="Choose a fruit" />
            </Select.Trigger>
            <Select.Content>
              <FruitOptions />
            </Select.Content>
          </Select.Root>
        </Field.Root>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const box = getComputedStyle(canvas.getByRole("combobox", { name: "Default size" }));
    const md = getComputedStyle(canvas.getByRole("combobox", { name: "Medium size" }));
    await expect(box.height).toBe("40px");
    for (const property of ["height", "fontSize", "lineHeight", "paddingLeft", "gap"] as const) {
      await expect(box[property]).toBe(md[property]);
    }
  },
};

/**
 * Tokens do gatilho: o peso dos selects (`--mz-control-select-font-weight`, o mesmo do
 * `NativeSelect`, por cima de `--mz-control-font-weight`), a cor do placeholder e a sombra. O
 * gatilho `pill` continua com o próprio peso.
 */
export const ThemedKindTokens: Story = {
  render: (args) => (
    <div
      className="flex w-72 flex-col gap-4"
      style={
        {
          "--mz-control-font-weight": "500",
          "--mz-control-select-font-weight": "700",
          "--mz-control-placeholder-color": "var(--mz-color-fg-default)",
          "--mz-control-shadow": "3px 3px 0 var(--mz-color-fg-default)",
        } as CSSProperties
      }
    >
      {(["default", "pill"] as const).map((variant) => (
        <Field.Root key={variant}>
          <Field.Label>{variant === "pill" ? "Pill" : "Fruit"}</Field.Label>
          <Select.Root {...args}>
            <Select.Trigger variant={variant}>
              <Select.Value placeholder="Choose a fruit" />
            </Select.Trigger>
            <Select.Content>
              <FruitOptions />
            </Select.Content>
          </Select.Root>
        </Field.Root>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Fruit" });
    const box = getComputedStyle(trigger);
    await expect(box.fontWeight).toBe("700");
    await expect(getComputedStyle(trigger.firstElementChild!).color).toBe(box.color);
    await expect(box.boxShadow.endsWith(`${box.color} 3px 3px 0px 0px`)).toBe(true);
    await expect(getComputedStyle(canvas.getByRole("combobox", { name: "Pill" })).fontWeight).toBe("500");
  },
};

/** Sem tema, o placeholder tem a cor apagada, o gatilho não tem sombra e o peso é o do texto em volta. */
export const DefaultKindTokens: Story = {
  render: (args) => (
    <Field.Root className="w-72 font-semibold">
      <Field.Label>Fruit</Field.Label>
      <Select.Root {...args}>
        <Select.Trigger>
          <Select.Value placeholder="Choose a fruit" />
        </Select.Trigger>
        <Select.Content>
          <FruitOptions />
        </Select.Content>
      </Select.Root>
      <span data-testid="muted" className="text-fg-muted" />
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Fruit" });
    await expect(getComputedStyle(trigger).fontWeight).toBe("600");
    await expect(getComputedStyle(trigger.firstElementChild!).color).toBe(getComputedStyle(canvas.getByTestId("muted")).color);
    await expect(getComputedStyle(trigger).boxShadow).toMatch(/^rgba\(0, 0, 0, 0\) 0px 0px 0px 0px(, rgba\(0, 0, 0, 0\) 0px 0px 0px 0px)*$/);
  },
};

/** Um tema numa classe de uma área que muda a cor apagada chega ao placeholder do gatilho. */
export const PlaceholderAreaTheme: Story = {
  render: (args) => (
    <>
      <style>{`.select-area-theme { --mz-color-fg-muted: var(--mz-color-fg-default); }`}</style>
      <Field.Root className="select-area-theme w-72">
        <Field.Label>Fruit</Field.Label>
        <Select.Root {...args}>
          <Select.Trigger>
            <Select.Value placeholder="Choose a fruit" />
          </Select.Trigger>
          <Select.Content>
            <FruitOptions />
          </Select.Content>
        </Select.Root>
      </Field.Root>
    </>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Fruit" });
    await expect(getComputedStyle(trigger.firstElementChild!).color).toBe(getComputedStyle(trigger).color);
  },
};
