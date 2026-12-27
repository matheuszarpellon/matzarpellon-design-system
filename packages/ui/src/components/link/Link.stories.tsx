import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ComponentPropsWithRef, useEffect, useRef, useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { Button } from "../button/Button";
import { Link, type LinkProps } from "./Link";

const buttonVariants = [
  "primary",
  "secondary",
  "ghost",
  "danger",
  "primary-outline",
  "danger-outline",
  "accent",
  "accent-2",
  "accent-3",
  "link",
] as const satisfies LinkProps["buttonVariant"][];
const sizes = ["sm", "md", "touch", "lg", "xl"] as const satisfies LinkProps["size"][];

const meta = {
  title: "Navigation/Link",
  component: Link,
  args: {
    href: "#inline",
    children: "Read the guide",
  },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Inside running text: underlined, so it is not told apart from the text by color alone. */
export const Inline: Story = {
  render: (args) => (
    <p className="text-fg">
      Before you start, <Link {...args} /> to set up your project.
    </p>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Read the guide" });
    await expect(link).toHaveAttribute("href", "#inline");
  },
};

/** On its own (a "see all" link, a footer link): no underline until hover. */
export const Standalone: Story = {
  args: { variant: "standalone", href: "#standalone", children: "See all projects" },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "See all projects" });
    await expect(link).toHaveAttribute("href", "#standalone");
  },
};

/**
 * Looks like a Button but stays a link: use it for navigation ("Get started" going to
 * another page). For actions, use Button. `buttonVariant` and `size` take the Button values.
 */
export const ButtonStyle: Story = {
  args: { variant: "button", href: "#start", children: "Get started" },
  render: (args) => (
    <div className="flex items-center gap-3">
      <Link {...args} />
      <Button>Reference</Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Get started" });
    const button = canvas.getByRole("button", { name: "Reference" });
    await expect(link).toHaveAttribute("href", "#start");
    const linkStyle = getComputedStyle(link);
    const buttonStyle = getComputedStyle(button);
    await expect(linkStyle.backgroundColor).toBe(buttonStyle.backgroundColor);
    await expect(linkStyle.color).toBe(buttonStyle.color);
    await expect(linkStyle.height).toBe(buttonStyle.height);
  },
};

/** Every Button variant and size, still announced as links. */
export const ButtonStyleVariants: Story = {
  args: { variant: "button" },
  render: (args) => (
    <div className="flex flex-col gap-3">
      {sizes.map((size) => (
        <div key={size} className="flex items-center gap-3">
          {buttonVariants.map((buttonVariant) => (
            <Link key={buttonVariant} {...args} buttonVariant={buttonVariant} size={size} href={`#${buttonVariant}-${size}`}>
              {buttonVariant} {size}
            </Link>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("link")).toHaveLength(buttonVariants.length * sizes.length);
    await expect(canvas.queryAllByRole("button")).toHaveLength(0);
  },
};

/**
 * `buttonSurface="inverse"` puts a button-styled link on a dark bar, as Button's
 * `surface="inverse"`: the same border and shadow as the Button next to it.
 */
export const ButtonStyleInverseSurface: Story = {
  args: { variant: "button", buttonVariant: "secondary", buttonSurface: "inverse", href: "#see", children: "See all" },
  render: (args) => (
    <div className="flex items-center gap-3 rounded-lg bg-inverse p-3">
      <Link {...args} />
      <Button variant="secondary" surface="inverse">
        Reference
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const link = getComputedStyle(canvas.getByRole("link", { name: "See all" }));
    const button = getComputedStyle(canvas.getByRole("button", { name: "Reference" }));
    await expect(link.borderTopColor).toBe(button.borderTopColor);
    await expect(link.boxShadow).toBe(button.boxShadow);
    await expect(link.height).toBe(button.height);
  },
};

/**
 * Stand-in for a framework's link component (such as Next.js `Link`): it renders its own
 * `<a>`, forwarding the props and the ref it receives, and marks itself so the test can
 * tell it was used.
 */
function FrameworkLink({ ref, ...props }: ComponentPropsWithRef<"a">) {
  return <a ref={ref} data-framework-link="" {...props} />;
}

/** `render` swaps the `<a>` for a framework's link; role, styles and `href` are kept. */
export const WithFrameworkLink: Story = {
  args: { href: undefined, children: undefined },
  render: (args) => (
    <p className="text-fg">
      <Link {...args} href="#plain">
        Plain link
      </Link>{" "}
      and{" "}
      <Link {...args} render={<FrameworkLink href="#framework" />}>
        Framework link
      </Link>
    </p>
  ),
  play: async ({ canvas }) => {
    const plain = canvas.getByRole("link", { name: "Plain link" });
    const framework = canvas.getByRole("link", { name: "Framework link" });
    await expect(framework).toHaveAttribute("data-framework-link");
    await expect(framework).toHaveAttribute("href", "#framework");
    await expect(framework.className).toBe(plain.className);
  },
};

/**
 * `external` opens the link in a new tab (with `rel="noopener noreferrer"`), shows an icon
 * and tells screen readers about it with a default text.
 */
export const External: Story = {
  args: { external: true, href: "https://example.com", children: "Example site" },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Example site (opens in a new tab)" });
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    const icon = link.querySelector("svg");
    await expect(icon).toBeVisible();
    await expect(icon).toHaveAttribute("aria-hidden", "true");
  },
};

/** A `rel` passed by the project is added to `noopener noreferrer`, never in place of it. */
export const ExternalWithRel: Story = {
  args: { external: true, rel: "nofollow", href: "https://example.com", children: "Example site" },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Example site (opens in a new tab)" });
    await expect(link).toHaveAttribute("rel", "noopener noreferrer nofollow");
  },
};

/** The screen reader text of an external link can be replaced, for example to localize it. */
export const ExternalCustomLabel: Story = {
  args: {
    external: true,
    externalLabel: "(abre em uma nova aba)",
    href: "https://example.com",
    children: "Site de exemplo",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Site de exemplo (abre em uma nova aba)" })).toBeVisible();
  },
};

/** External also works with the other variants. */
export const ExternalVariants: Story = {
  args: { external: true, href: "https://example.com" },
  render: (args) => (
    <div className="flex flex-col items-start gap-3">
      <p className="text-fg">
        See the <Link {...args}>inline docs</Link> for details.
      </p>
      <Link {...args} variant="standalone">
        Standalone docs
      </Link>
      <Link {...args} variant="button">
        Button docs
      </Link>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const name of ["inline docs", "Standalone docs", "Button docs"]) {
      await expect(canvas.getByRole("link", { name: `${name} (opens in a new tab)` })).toHaveAttribute("target", "_blank");
    }
  },
};

/** Reached with Tab, shows the focus ring and is followed with Enter, in every variant. */
export const Keyboard: Story = {
  args: {
    // Keeps the test on the page: the click still fires, the navigation does not.
    onClick: fn((event) => event.preventDefault()),
  },
  render: (args) => (
    <div className="flex flex-col items-start gap-3">
      <p className="text-fg">
        See the{" "}
        <Link {...args} href="#keyboard-inline">
          inline link
        </Link>
        .
      </p>
      <Link {...args} variant="standalone" href="#keyboard-standalone">
        Standalone link
      </Link>
      <Link {...args} variant="button" href="#keyboard-button">
        Button link
      </Link>
    </div>
  ),
  play: async ({ args, canvas }) => {
    const names = ["inline link", "Standalone link", "Button link"];
    for (const [index, name] of names.entries()) {
      const link = canvas.getByRole("link", { name });
      await userEvent.tab();
      await expect(link).toHaveFocus();
      await expect(getComputedStyle(link).outlineStyle).toBe("solid");
      await userEvent.keyboard("{Enter}");
      await expect(args.onClick).toHaveBeenCalledTimes(index + 1);
    }
  },
};

/** The consumer's `className` wins over the variant classes, in the button-styled variant too. */
export const CustomClassName: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Link {...args} href="#custom-text" className="no-underline">
        No underline
      </Link>
      <Link {...args} variant="button" href="#custom-button" className="rounded-full">
        Rounded
      </Link>
    </div>
  ),
  play: async ({ canvas }) => {
    const text = canvas.getByRole("link", { name: "No underline" });
    await expect(text).toHaveClass("no-underline");
    await expect(text).not.toHaveClass("underline");
    const button = canvas.getByRole("link", { name: "Rounded" });
    await expect(button).toHaveClass("rounded-full");
    await expect(button).not.toHaveClass("rounded-md");
  },
};

function LinkWithRef() {
  const ref = useRef<HTMLAnchorElement>(null);
  const [tagName, setTagName] = useState("none");
  useEffect(() => setTagName(ref.current?.tagName ?? "none"), []);
  return (
    <div className="flex flex-col items-start gap-2">
      <Link ref={ref} href="#ref" aria-describedby="ref-hint" data-testid="ref-link">
        Link with ref
      </Link>
      <p id="ref-hint" className="text-sm text-fg-muted">
        ref: {tagName}
      </p>
    </div>
  );
}

/** `ref` reaches the `<a>`, and native props (`aria-*`, `data-*`) are passed through. */
export const RefAndNativeProps: Story = {
  render: () => <LinkWithRef />,
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Link with ref" });
    await expect(link).toHaveAttribute("data-testid", "ref-link");
    await expect(link).toHaveAccessibleDescription("ref: A");
  },
};

/** Every variant in dark mode, so axe also checks the dark contrast. */
export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: (args) => (
    <div className="flex flex-col items-start gap-3 bg-canvas p-4">
      <p className="text-fg">
        Before you start,{" "}
        <Link {...args} href="#dark-inline">
          read the guide
        </Link>
        .
      </p>
      <Link {...args} variant="standalone" href="#dark-standalone">
        See all projects
      </Link>
      <Link {...args} variant="standalone" external href="https://example.com">
        Example site
      </Link>
      <div className="flex items-center gap-3">
        {buttonVariants.map((buttonVariant) => (
          <Link key={buttonVariant} {...args} variant="button" buttonVariant={buttonVariant} href={`#dark-${buttonVariant}`}>
            {buttonVariant}
          </Link>
        ))}
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    await expect(canvas.getAllByRole("link")).toHaveLength(3 + buttonVariants.length);
  },
};
