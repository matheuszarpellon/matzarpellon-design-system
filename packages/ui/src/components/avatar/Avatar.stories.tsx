import type { Meta, StoryObj } from "@storybook/react-vite";
import { User } from "lucide-react";
import { createRef } from "react";
import { expect, waitFor } from "storybook/test";
import { Avatar, getInitials, type AvatarProps } from "./Avatar";

/** A local picture, so the stories never depend on the network. */
const picture =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="#7c9cbf"/><circle cx="48" cy="38" r="18" fill="#e8eef5"/><rect x="18" y="62" width="60" height="34" rx="17" fill="#e8eef5"/></svg>',
  );
/** A URL that fails to load, to show the fallback. */
const broken = "data:image/png;base64,broken";

const sizes = ["sm", "md", "lg"] as const satisfies AvatarProps["size"][];

const meta = {
  title: "Display/Avatar",
  component: Avatar,
  args: {
    name: "Ada Lovelace",
  },
  argTypes: {
    size: { control: "inline-radio", options: sizes },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The picture loads and fills the circle. The avatar is an image named by `name`. */
export const WithPicture: Story = {
  args: { src: picture },
  play: async ({ canvas }) => {
    const avatar = canvas.getByRole("img", { name: "Ada Lovelace" });
    await waitFor(() => expect(avatar.querySelector("img")).not.toBeNull());
    // The inner <img> has an empty alt: the outer element already names the avatar.
    await expect(avatar.querySelector("img")).toHaveAttribute("alt", "");
  },
};

/** Without a picture, the initials of `name` show, hidden from screen readers. */
export const Initials: Story = {
  play: async ({ canvas }) => {
    const avatar = canvas.getByRole("img", { name: "Ada Lovelace" });
    await expect(avatar).toHaveTextContent("AL");
    await expect(avatar.querySelector("[aria-hidden='true']")).toHaveTextContent("AL");
  },
};

/** When the picture fails to load, the fallback takes its place. */
export const BrokenPicture: Story = {
  args: { src: broken },
  play: async ({ canvas }) => {
    const avatar = canvas.getByRole("img", { name: "Ada Lovelace" });
    await waitFor(() => expect(avatar).toHaveTextContent("AL"));
    await expect(avatar.querySelector("img")).toBeNull();
  },
};

/** `fallback` replaces the initials, for example with an icon. */
export const IconFallback: Story = {
  args: { name: "Guest", fallback: <User /> },
  play: async ({ canvas }) => {
    const avatar = canvas.getByRole("img", { name: "Guest" });
    await expect(avatar.querySelector("svg")).not.toBeNull();
  },
};

/** Without `name` the avatar is decorative: the name must already be next to it. */
export const Decorative: Story = {
  args: { name: undefined, fallback: <User /> },
  render: (args) => (
    <p className="flex items-center gap-2 text-sm text-fg">
      <Avatar {...args} size="sm" data-testid="avatar" />
      Grace Hopper
    </p>
  ),
  play: async ({ canvas }) => {
    const avatar = canvas.getByTestId("avatar");
    await expect(avatar).toHaveAttribute("aria-hidden", "true");
    await expect(avatar).not.toHaveAttribute("role");
  },
};

/** The three sizes line up with the control heights (32, 40 and 48 pixels). */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      {sizes.map((size) => (
        <Avatar key={size} {...args} size={size} name={`Size ${size}`} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const heights = { sm: 32, md: 40, lg: 48 };
    for (const [size, height] of Object.entries(heights)) {
      const avatar = canvas.getByRole("img", { name: `Size ${size}` });
      await expect(avatar.getBoundingClientRect().height).toBe(height);
    }
  },
};

/** Initials and icon fallbacks in dark mode, so axe checks the dark colors. */
export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: (args) => (
    <div className="flex items-center gap-3 rounded-lg bg-canvas p-6">
      <Avatar {...args} />
      <Avatar {...args} name="Guest" fallback={<User />} />
      <Avatar {...args} name="With picture" src={picture} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await expect(canvas.getByRole("img", { name: "Ada Lovelace" })).toHaveTextContent("AL");
  },
};

/** The initials helper: first letter of the first and the last word. */
export const InitialsHelper: Story = {
  play: async () => {
    await expect(getInitials("Ada Lovelace")).toBe("AL");
    await expect(getInitials("  grace  brewster murray hopper ")).toBe("GH");
    await expect(getInitials("Plato")).toBe("P");
    await expect(getInitials("")).toBe("");
  },
};

const avatarRef = createRef<HTMLSpanElement>();

/** Native props and `ref` reach the outer element, and the project's `className` wins on conflicts. */
export const NativePropsAndClassName: Story = {
  render: (args) => <Avatar {...args} ref={avatarRef} data-testid="avatar" title="Ada" className="rounded-md" />,
  play: async ({ canvas }) => {
    const avatar = canvas.getByTestId("avatar");
    await expect(avatarRef.current).toBe(avatar);
    await expect(avatar).toHaveAttribute("title", "Ada");
    await expect(avatar).toHaveClass("rounded-md");
    await expect(avatar).not.toHaveClass("rounded-full");
  },
};
