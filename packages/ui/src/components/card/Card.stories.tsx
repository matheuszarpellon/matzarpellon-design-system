import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Button } from "../button/Button";
import { Card, type CardRootProps } from "./Card";

const meta = {
  title: "Layout/Card",
  component: Card.Root,
  args: {
    className: "w-80",
  },
  render: (args: CardRootProps) => (
    <Card.Root {...args}>
      <Card.Header>
        <Card.Title>Monthly report</Card.Title>
        <Card.Description>Sales from the last 30 days.</Card.Description>
      </Card.Header>
      <Card.Body>Revenue grew 12% compared with the previous month.</Card.Body>
    </Card.Root>
  ),
} satisfies Meta<typeof Card.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The default variant: a border on the surface color, no shadow. */
export const Outlined: Story = {
  args: { "data-testid": "card" } as CardRootProps,
  play: async ({ canvas }) => {
    const card = canvas.getByTestId("card");
    await expect(card).toHaveClass("border", "border-border", "bg-surface");
    await expect(card).not.toHaveClass("shadow-md");
    // The title is a heading by default (level 3) and the description is plain text.
    await expect(canvas.getByRole("heading", { name: "Monthly report", level: 3 })).toBeVisible();
    await expect(canvas.getByText("Sales from the last 30 days.").tagName).toBe("P");
  },
};

/** Lifted off the page with a shadow, on the raised surface color. */
export const Elevated: Story = {
  args: { variant: "elevated", "data-testid": "card" } as CardRootProps,
  play: async ({ canvas }) => {
    const card = canvas.getByTestId("card");
    await expect(card).toHaveClass("shadow-md", "bg-surface-raised");
    await expect(card).not.toHaveClass("border");
  },
};

/** `render` turns the title into the heading level that fits the page outline. */
export const TitleAsH2: Story = {
  render: (args: CardRootProps) => (
    <Card.Root {...args}>
      <Card.Header>
        <Card.Title render={<h2 />}>Account settings</Card.Title>
      </Card.Header>
      <Card.Body>Manage your profile and preferences.</Card.Body>
    </Card.Root>
  ),
  play: async ({ canvas }) => {
    const heading = canvas.getByRole("heading", { name: "Account settings", level: 2 });
    await expect(heading.tagName).toBe("H2");
    // The title keeps its styles on the new element.
    await expect(heading).toHaveClass("font-semibold");
  },
};

/** Every part is optional: a body alone is a valid card. */
export const BodyOnly: Story = {
  args: { "data-testid": "card" } as CardRootProps,
  render: (args: CardRootProps) => (
    <Card.Root {...args}>
      <Card.Body>Just some grouped content.</Card.Body>
    </Card.Root>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("card")).toHaveTextContent("Just some grouped content.");
    await expect(canvas.queryByRole("heading")).not.toBeInTheDocument();
  },
};

/** The footer holds the card's actions, aligned to the end. */
export const WithFooterActions: Story = {
  render: (args: CardRootProps) => (
    <Card.Root {...args}>
      <Card.Header>
        <Card.Title>Delete project?</Card.Title>
        <Card.Description>This removes every file in the project.</Card.Description>
      </Card.Header>
      <Card.Footer>
        <Button variant="secondary">Cancel</Button>
        <Button variant="danger">Delete</Button>
      </Card.Footer>
    </Card.Root>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Cancel" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Delete" })).toBeVisible();
  },
};

/**
 * Parts forward native props and `ref`, and `className` merges with the defaults
 * (the consumer wins on conflicts). `render` on the root turns it into an `article`.
 */
export const CustomElementAndClasses: Story = {
  render: (args: CardRootProps) => (
    <Card.Root {...args} render={<article />} aria-labelledby="card-title" className="w-80 p-8">
      <Card.Title id="card-title">Release notes</Card.Title>
      <Card.Body>Version 0.2 adds the Card.</Card.Body>
    </Card.Root>
  ),
  play: async ({ canvas }) => {
    const article = canvas.getByRole("article", { name: "Release notes" });
    await expect(article).toHaveClass("p-8");
    await expect(article).not.toHaveClass("p-6");
  },
};

/** Both variants in dark mode. Switch the toolbar theme to compare with light mode. */
export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: (args: CardRootProps) => (
    <div className="flex flex-col gap-4 bg-canvas p-4">
      <Card.Root {...args} variant="outlined">
        <Card.Header>
          <Card.Title>Outlined</Card.Title>
          <Card.Description>Border on the surface color.</Card.Description>
        </Card.Header>
      </Card.Root>
      <Card.Root {...args} variant="elevated">
        <Card.Header>
          <Card.Title>Elevated</Card.Title>
          <Card.Description>Shadow on the raised surface.</Card.Description>
        </Card.Header>
      </Card.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("heading")).toHaveLength(2);
    await expect(document.documentElement.dataset.theme).toBe("dark");
  },
};
