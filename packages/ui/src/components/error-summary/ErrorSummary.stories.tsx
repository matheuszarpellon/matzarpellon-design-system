import type { Meta, StoryObj } from "@storybook/react-vite";
import { CircleAlert } from "lucide-react";
import { useRef, useState, type CSSProperties, type FormEvent } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { Button } from "../button/Button";
import { Field } from "../field/Field";
import { Input } from "../input/Input";
import { NativeSelect } from "../native-select/NativeSelect";
import { ErrorSummary, type ErrorSummaryRootProps } from "./ErrorSummary";

/** The computed color of a `--mz-*` color token inside `element`. */
function resolvedColor(element: HTMLElement, token: string) {
  const probe = document.createElement("span");
  probe.style.color = `var(${token})`;
  element.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

const meta = {
  title: "Forms/ErrorSummary",
  component: ErrorSummary.Root,
  args: { className: "w-96" },
  render: (args: ErrorSummaryRootProps) => (
    <div className="flex flex-col gap-6">
      <ErrorSummary.Root {...args}>
        <ErrorSummary.Title>2 required fields are missing</ErrorSummary.Title>
        <ErrorSummary.List>
          <ErrorSummary.Item targetId="static-name">Enter the product name</ErrorSummary.Item>
          <ErrorSummary.Item targetId="static-price">Enter the price</ErrorSummary.Item>
        </ErrorSummary.List>
      </ErrorSummary.Root>
      <Field.Root required invalid>
        <Field.Label>Name</Field.Label>
        <Input id="static-name" />
        <Field.Error>Enter the product name</Field.Error>
      </Field.Root>
      <Field.Root required invalid>
        <Field.Label>Price</Field.Label>
        <Input id="static-price" inputMode="decimal" />
        <Field.Error>Enter the price</Field.Error>
      </Field.Root>
    </div>
  ),
} satisfies Meta<typeof ErrorSummary.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The summary takes the focus when it appears and is named by its title, so screen
 * readers read the title. It is not a live region, to avoid a second announcement.
 */
export const Default: Story = {
  play: async ({ canvas }) => {
    const summary = canvas.getByRole("group", { name: "2 required fields are missing" });
    await expect(summary).toHaveFocus();
    await expect(summary).toHaveAttribute("tabindex", "-1");
    await expect(summary).not.toHaveAttribute("role", "alert");
    await expect(canvas.getByRole("heading", { name: "2 required fields are missing", level: 2 })).toBeVisible();
    const links = canvas.getAllByRole("link");
    await expect(links).toHaveLength(2);
    await expect(links[0]).toHaveAttribute("href", "#static-name");
  },
};

/** A link moves the focus to its field (an `Input` inside a `Field`), without changing the URL. */
export const LinkFocusesField: Story = {
  play: async ({ canvas }) => {
    const hash = window.location.hash;
    await userEvent.click(canvas.getByRole("link", { name: "Enter the price" }));
    // The control keeps its label inside the Field, and the link reaches it by its id.
    await expect(canvas.getByLabelText(/Price/)).toHaveFocus();
    await expect(window.location.hash).toBe(hash);
  },
};

/** From the summary, Tab reaches the links in order, and Enter follows them. */
export const Keyboard: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("group")).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: "Enter the product name" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: "Enter the price" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByLabelText(/Price/)).toHaveFocus();
  },
};

/** Without children, the title reads "There is a problem". A description can follow it. */
export const DefaultTitle: Story = {
  render: (args: ErrorSummaryRootProps) => (
    <div className="flex flex-col gap-6">
      <ErrorSummary.Root {...args}>
        <ErrorSummary.Title />
        <ErrorSummary.Description>Fix the fields below and save again.</ErrorSummary.Description>
        <ErrorSummary.List>
          <ErrorSummary.Item targetId="email">Enter an email address</ErrorSummary.Item>
        </ErrorSummary.List>
      </ErrorSummary.Root>
      <Field.Root invalid>
        <Field.Label>Email</Field.Label>
        <Input id="email" type="email" />
        <Field.Error>Enter an email address</Field.Error>
      </Field.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: "There is a problem" })).toHaveFocus();
    await expect(canvas.getByText("Fix the fields below and save again.").tagName).toBe("P");
  },
};

/** Both the summary and the fields in dark mode; axe checks the contrast there too. */
export const Dark: Story = {
  globals: { theme: "dark" },
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await expect(canvas.getByRole("group")).toHaveFocus();
  },
};

/** `focusOnMount={false}` leaves the focus where it is. */
export const WithoutFocus: Story = {
  args: { focusOnMount: false },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("group")).not.toHaveFocus();
  },
};

/**
 * `role="alert"` announces a summary that appears without taking the focus, such as one
 * updated while the user types. Use it with `focusOnMount={false}`.
 */
export const AsAlert: Story = {
  args: { focusOnMount: false, role: "alert" } as ErrorSummaryRootProps,
  play: async ({ canvas }) => {
    const summary = canvas.getByRole("alert");
    await expect(summary).toHaveAccessibleName("2 required fields are missing");
    await expect(summary).not.toHaveFocus();
  },
};

/** `onClick` on an item runs first; `preventDefault()` there keeps the link from moving the focus. */
export const CustomClick: Story = {
  render: (args: ErrorSummaryRootProps) => <CustomClickExample {...args} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("link", { name: "Enter the product name" }));
    await expect(customClick).toHaveBeenCalledTimes(1);
    await expect(canvas.getByLabelText(/Name/)).not.toHaveFocus();
  },
};

const customClick = fn((event: { preventDefault: () => void }) => event.preventDefault());

function CustomClickExample(props: ErrorSummaryRootProps) {
  customClick.mockClear();
  return (
    <div className="flex flex-col gap-6">
      <ErrorSummary.Root {...props} focusOnMount={false}>
        <ErrorSummary.Title>There is a problem</ErrorSummary.Title>
        <ErrorSummary.List>
          <ErrorSummary.Item targetId="custom-name" onClick={customClick}>
            Enter the product name
          </ErrorSummary.Item>
        </ErrorSummary.List>
      </ErrorSummary.Root>
      <Field.Root invalid>
        <Field.Label>Name</Field.Label>
        <Input id="custom-name" />
        <Field.Error>Enter the product name</Field.Error>
      </Field.Root>
    </div>
  );
}

/** `render` changes the title's heading level; `className` is merged, and the project wins. */
export const RenderAndClassName: Story = {
  render: (args: ErrorSummaryRootProps) => (
    <ErrorSummary.Root {...args} className="p-6" data-testid="summary">
      <ErrorSummary.Title render={<h3 />} id="custom-title" className="text-lg">
        Check the form
      </ErrorSummary.Title>
      <ErrorSummary.List>
        <ErrorSummary.Item targetId="missing" className="no-underline">
          Pick a category
        </ErrorSummary.Item>
      </ErrorSummary.List>
    </ErrorSummary.Root>
  ),
  play: async ({ canvas }) => {
    const summary = canvas.getByTestId("summary");
    await expect(summary).toHaveClass("p-6");
    await expect(summary).not.toHaveClass("px-[var(--mz-error-summary-padding-x,--spacing(4))]", "py-[var(--mz-error-summary-padding-y,--spacing(4))]");
    await expect(getComputedStyle(summary).paddingLeft).toBe("24px");
    // A custom id on the title still names the summary.
    await expect(summary).toHaveAttribute("aria-labelledby", "custom-title");
    const title = canvas.getByRole("heading", { name: "Check the form", level: 3 });
    await expect(title).toHaveClass("text-lg");
    await expect(title).not.toHaveClass("text-[length:var(--mz-error-summary-title-font-size,var(--mz-font-size-base))]");
    // The project's text size brings its own line height.
    await expect(getComputedStyle(title).lineHeight).toBe("28px");
    const link = canvas.getByRole("link", { name: "Pick a category" });
    await expect(link).toHaveClass("no-underline");
    await expect(link).not.toHaveClass("underline");
  },
};

/**
 * A whole form: the summary appears after a failed submit and takes the focus. Remounting
 * it with `key={submitCount}` moves the focus to it again after each failed submit.
 */
export const InForm: Story = {
  render: () => <ProductForm />,
  play: async ({ canvas }) => {
    const save = canvas.getByRole("button", { name: "Save" });
    await expect(canvas.queryByRole("group")).toBeNull();

    await userEvent.click(save);
    const summary = await canvas.findByRole("group", { name: "2 required fields are missing" });
    await waitFor(() => expect(summary).toHaveFocus());

    // The link to the category reaches a native select inside a Field.
    await userEvent.click(canvas.getByRole("link", { name: "Choose a category" }));
    const category = canvas.getByLabelText(/Category/);
    await expect(category).toHaveFocus();
    await userEvent.selectOptions(category, "Stickers");

    // Another failed submit: one error left, and the focus goes back to the summary.
    await userEvent.click(save);
    const updated = await canvas.findByRole("group", { name: "1 required field is missing" });
    await waitFor(() => expect(updated).toHaveFocus());
    await expect(canvas.getAllByRole("link")).toHaveLength(1);

    await userEvent.click(canvas.getByRole("link", { name: "Enter the product name" }));
    const name = canvas.getByLabelText(/Name/);
    await expect(name).toHaveFocus();
    await userEvent.type(name, "Capybara sticker");

    await userEvent.click(save);
    await waitFor(() => expect(canvas.queryByRole("group")).toBeNull());
    await expect(canvas.getByText("Saved.")).toBeVisible();
  },
};

interface ProductErrors {
  name?: string;
  category?: string;
}

function ProductForm() {
  const [errors, setErrors] = useState<ProductErrors>({});
  const [submitCount, setSubmitCount] = useState(0);
  const [saved, setSaved] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next: ProductErrors = {};
    if (!String(data.get("name") ?? "").trim()) next.name = "Enter the product name";
    if (!data.get("category")) next.category = "Choose a category";
    setErrors(next);
    setSubmitCount((count) => count + 1);
    setSaved(Object.keys(next).length === 0);
  }

  const entries = Object.entries(errors) as [keyof ProductErrors, string][];
  const count = entries.length;

  return (
    <form noValidate onSubmit={handleSubmit} className="flex w-96 flex-col gap-4">
      {count > 0 && (
        <ErrorSummary.Root key={submitCount}>
          <ErrorSummary.Title>
            {count === 1 ? "1 required field is missing" : `${count} required fields are missing`}
          </ErrorSummary.Title>
          <ErrorSummary.List>
            {entries.map(([field, message]) => (
              <ErrorSummary.Item key={field} targetId={`product-${field}`}>
                {message}
              </ErrorSummary.Item>
            ))}
          </ErrorSummary.List>
        </ErrorSummary.Root>
      )}
      <Field.Root required invalid={Boolean(errors.name)}>
        <Field.Label>Name</Field.Label>
        <Input id="product-name" name="name" />
        <Field.Error>{errors.name}</Field.Error>
      </Field.Root>
      <Field.Root required invalid={Boolean(errors.category)}>
        <Field.Label>Category</Field.Label>
        <NativeSelect id="product-category" name="category" defaultValue="">
          <option value="" disabled>
            Pick one
          </option>
          <option>Stickers</option>
          <option>Mugs</option>
        </NativeSelect>
        <Field.Error>{errors.category}</Field.Error>
      </Field.Root>
      <div>
        <Button type="submit">Save</Button>
      </div>
      {saved && <p role="status">Saved.</p>}
    </form>
  );
}

/** `ref` reaches the root element, so `ref.current.focus()` moves the focus to the summary again. */
export const ForwardsRef: Story = {
  render: (args: ErrorSummaryRootProps) => <RefProbe {...args} />,
  play: async ({ canvas }) => {
    const summary = canvas.getByRole("group", { name: "There is a problem" });
    await userEvent.click(canvas.getByRole("button", { name: "Focus the summary" }));
    await expect(summary).toHaveFocus();
    await expect(summary.tagName).toBe("DIV");
  },
};

function RefProbe(props: ErrorSummaryRootProps) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="flex flex-col gap-4">
      <ErrorSummary.Root {...props} ref={ref} focusOnMount={false}>
        <ErrorSummary.Title />
        <ErrorSummary.List>
          <ErrorSummary.Item targetId="ref-name">Enter the product name</ErrorSummary.Item>
        </ErrorSummary.List>
      </ErrorSummary.Root>
      <Field.Root invalid>
        <Field.Label>Name</Field.Label>
        <Input id="ref-name" />
        <Field.Error>Enter the product name</Field.Error>
      </Field.Root>
      <div>
        <Button variant="secondary" onClick={() => ref.current?.focus()}>
          Focus the summary
        </Button>
      </div>
    </div>
  );
}

/**
 * By default: 16px of padding, 12px of gap, a 6px radius, a bulleted list, a semibold title
 * and links in the danger text color.
 */
export const DefaultLayout: Story = {
  play: async ({ canvas }) => {
    const summary = canvas.getByRole("group");
    const style = getComputedStyle(summary);
    await expect(style.paddingTop).toBe("16px");
    await expect(style.paddingLeft).toBe("16px");
    await expect(style.rowGap).toBe("12px");
    await expect(style.borderTopLeftRadius).toBe("6px");
    await expect(style.fontSize).toBe("14px");
    const title = getComputedStyle(canvas.getByRole("heading"));
    await expect(title.fontSize).toBe("16px");
    await expect(title.fontWeight).toBe("600");
    await expect(title.color).toBe(style.color);
    const list = canvas.getByRole("list");
    await expect(getComputedStyle(list).listStyleType).toBe("disc");
    await expect(list).not.toHaveAttribute("role");
    const link = getComputedStyle(canvas.getAllByRole("link")[0] as HTMLElement);
    await expect(link.fontWeight).toBe("500");
    await expect(link.color).toBe(resolvedColor(summary, "--mz-color-danger-text"));
  },
};

/**
 * `icon` on the title shows an icon before it, and `variant="plain"` on the list shows
 * the links without bullets. The list is still announced as a list, and the summary's
 * name is still the title text.
 */
export const PlainListWithIcon: Story = {
  render: (args: ErrorSummaryRootProps) => (
    <ErrorSummary.Root {...args}>
      <ErrorSummary.Title icon={<CircleAlert />}>2 required fields are missing</ErrorSummary.Title>
      <ErrorSummary.List variant="plain">
        <ErrorSummary.Item targetId="plain-name">Enter the product name</ErrorSummary.Item>
        <ErrorSummary.Item targetId="plain-price">Enter the price</ErrorSummary.Item>
      </ErrorSummary.List>
    </ErrorSummary.Root>
  ),
  play: async ({ canvas }) => {
    const summary = canvas.getByRole("group", { name: "2 required fields are missing" });
    await expect(summary).toHaveFocus();
    const icon = canvas.getByRole("heading").querySelector("svg");
    await expect(icon).toHaveClass("lucide-circle-alert");
    await expect(icon?.closest("[aria-hidden='true']")).not.toBeNull();
    const list = canvas.getByRole("list");
    await expect(getComputedStyle(list).listStyleType).toBe("none");
    await expect(getComputedStyle(list).paddingInlineStart).toBe("0px");
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
  },
};

/**
 * A theme changes the box, the title and the links with the `--mz-error-summary-*`
 * tokens. Here: a tighter box with a larger radius, a title in the danger color and
 * larger, extrabold links in the text color.
 */
export const Themed: Story = {
  render: (args: ErrorSummaryRootProps) => (
    <div
      style={
        {
          "--mz-error-summary-radius": "0.875rem",
          "--mz-error-summary-padding-x": "calc(var(--mz-spacing-base) * 3.5)",
          "--mz-error-summary-padding-y": "calc(var(--mz-spacing-base) * 3)",
          "--mz-error-summary-gap": "calc(var(--mz-spacing-base) * 1.5)",
          "--mz-error-summary-font-size": "0.9375rem",
          "--mz-error-summary-title-color": "var(--mz-color-danger-text)",
          "--mz-error-summary-link-font-weight": "var(--mz-font-weight-extrabold)",
          "--mz-error-summary-link-color": "var(--mz-color-fg-default)",
        } as CSSProperties
      }
    >
      <ErrorSummary.Root {...args}>
        <ErrorSummary.Title icon={<CircleAlert />} render={<strong />}>
          2 required fields are missing
        </ErrorSummary.Title>
        <ErrorSummary.List variant="plain">
          <ErrorSummary.Item targetId="themed-name">Enter the product name</ErrorSummary.Item>
          <ErrorSummary.Item targetId="themed-price">Enter the price</ErrorSummary.Item>
        </ErrorSummary.List>
      </ErrorSummary.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const summary = canvas.getByRole("group", { name: "2 required fields are missing" });
    const style = getComputedStyle(summary);
    await expect(style.borderTopLeftRadius).toBe("14px");
    await expect(style.paddingLeft).toBe("14px");
    await expect(style.paddingTop).toBe("12px");
    await expect(style.rowGap).toBe("6px");
    const title = canvas.getByText("2 required fields are missing").parentElement as HTMLElement;
    await expect(title.tagName).toBe("STRONG");
    await expect(getComputedStyle(title).color).toBe(resolvedColor(summary, "--mz-color-danger-text"));
    const link = getComputedStyle(canvas.getAllByRole("link")[0] as HTMLElement);
    await expect(link.color).toBe(resolvedColor(summary, "--mz-color-fg-default"));
    await expect(link.fontSize).toBe("15px");
    await expect(link.fontWeight).toBe("800");
  },
};

/** The themed summary in dark mode; axe checks the contrast of the themed links there too. */
export const ThemedDark: Story = {
  ...Themed,
  globals: { theme: "dark" },
  play: async (context) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await Themed.play?.(context);
  },
};

/**
 * A theme set in a class of an area that changes only semantic tokens: the medium radius, the grid unit,
 * the semibold weight, the danger text color (of the links) and the default text color. The `--mz-error-summary-*` tokens are optional and fall
 * back to them on the summary itself, so it follows the area.
 */
export const AreaTheme: Story = {
  render: (args: ErrorSummaryRootProps) => (
    <>
      <style>{`.error-summary-area-theme {
  --mz-radius-md: 0px;
  --mz-spacing-base: 0.3125rem;
  --mz-font-weight-semibold: 800;
  --mz-color-danger-text: var(--mz-color-primary-text);
  --mz-color-fg-default: var(--mz-color-danger-text);
}`}</style>
      <div className="error-summary-area-theme">
        <ErrorSummary.Root {...args}>
          <ErrorSummary.Title>2 required fields are missing</ErrorSummary.Title>
          <ErrorSummary.List>
            <ErrorSummary.Item targetId="area-name">Enter the product name</ErrorSummary.Item>
            <ErrorSummary.Item targetId="area-price">Enter the price</ErrorSummary.Item>
          </ErrorSummary.List>
        </ErrorSummary.Root>
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const summary = canvas.getByRole("group", { name: "2 required fields are missing" });
    const style = getComputedStyle(summary);
    await expect(style.borderTopLeftRadius).toBe("0px");
    await expect(style.paddingLeft).toBe("20px");
    await expect(style.rowGap).toBe("15px");
    const title = getComputedStyle(canvas.getByRole("heading", { name: "2 required fields are missing" }));
    await expect(title.fontWeight).toBe("800");
    await expect(title.color).toBe(getComputedStyle(canvas.getAllByRole("link")[0] as HTMLElement).color);
    await expect(title.color).toBe(resolvedColor(summary, "--mz-color-primary-text"));
  },
};
