import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef, useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { getPaginationItems, Pagination, type PaginationProps } from "./Pagination";

const meta = {
  title: "Navigation/Pagination",
  component: Pagination,
  args: {
    page: 1,
    totalPages: 10,
    onPageChange: fn(),
  },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

function StatefulPagination(props: PaginationProps) {
  const [page, setPage] = useState(props.page);
  return (
    <Pagination
      {...props}
      page={page}
      onPageChange={(next) => {
        setPage(next);
        props.onPageChange?.(next);
      }}
    />
  );
}

/** Buttons call `onPageChange`; the parent owns the current page. */
export const Default: Story = {
  render: (args) => <StatefulPagination {...args} />,
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument();
    const first = canvas.getByRole("button", { name: "Page 1" });
    await expect(first).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("button", { name: "Previous" })).toBeDisabled();

    await userEvent.click(canvas.getByRole("button", { name: "Page 3" }));
    await expect(args.onPageChange).toHaveBeenLastCalledWith(3);
    await expect(canvas.getByRole("button", { name: "Page 3" })).toHaveAttribute("aria-current", "page");
    await expect(first).not.toHaveAttribute("aria-current");

    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(args.onPageChange).toHaveBeenLastCalledWith(4);
  },
};

/** Tab moves through the enabled controls, and Enter or Space picks a page without losing focus. */
export const KeyboardNavigation: Story = {
  render: (args) => <StatefulPagination {...args} />,
  play: async ({ args, canvas }) => {
    // Previous is disabled on the first page, so focus starts on page 1.
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Page 1" })).toHaveFocus();
    await userEvent.tab();
    const second = canvas.getByRole("button", { name: "Page 2" });
    await expect(second).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onPageChange).toHaveBeenLastCalledWith(2);
    await expect(second).toHaveFocus();
    await expect(second).toHaveAttribute("aria-current", "page");
    await userEvent.tab({ shift: true });
    await userEvent.tab({ shift: true });
    const previous = canvas.getByRole("button", { name: "Previous" });
    await expect(previous).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(args.onPageChange).toHaveBeenLastCalledWith(1);
  },
};

/** In the middle of a long list, gaps show as "…" and are hidden from screen readers. */
export const Ellipsis: Story = {
  args: { page: 10, totalPages: 20 },
  play: async ({ canvas }) => {
    const names = canvas.getAllByRole("button").map((button) => button.textContent);
    await expect(names).toEqual(["Previous", "1", "9", "10", "11", "20", "Next"]);
    const gaps = canvas.getAllByText("…");
    await expect(gaps).toHaveLength(2);
    for (const gap of gaps) await expect(gap).toHaveAttribute("aria-hidden", "true");
  },
};

/** With `getHref` the controls are links; on the last page, Next has no `href`. */
export const Links: Story = {
  args: { page: 5, totalPages: 5, getHref: (page: number) => `#page-${page}` },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Page 2" })).toHaveAttribute("href", "#page-2");
    await expect(canvas.getByRole("link", { name: "Page 5" })).toHaveAttribute("aria-current", "page");
    // On hover, a link keeps its text color: the current page its primary text, the others the ghost one.
    await expect(canvas.getByRole("link", { name: "Page 5" })).toHaveClass("[&[href]]:hover:text-primary-text");
    await expect(canvas.getByRole("link", { name: "Page 5" })).not.toHaveClass("[&[href]]:hover:text-fg");
    await expect(canvas.getByRole("link", { name: "Page 2" })).toHaveClass("[&[href]]:hover:text-fg");
    const next = canvas.getByText("Next").closest("a")!;
    await expect(next).not.toHaveAttribute("href");
    await expect(next).toHaveAttribute("aria-disabled", "true");
  },
};

/** Every text can be replaced, to localize the component. */
export const Localized: Story = {
  args: {
    page: 2,
    totalPages: 3,
    label: "Paginação",
    previousLabel: "Anterior",
    nextLabel: "Próxima",
    getPageLabel: (page: number) => `Página ${page}`,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: "Paginação" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Anterior" })).toBeEnabled();
    await expect(canvas.getByRole("button", { name: "Página 2" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("button", { name: "Próxima" })).toBeEnabled();
  },
};

/** The two sizes match the Button heights (32 and 40 pixels). */
export const Sizes: Story = {
  args: { totalPages: 3 },
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Pagination {...args} size="sm" label="Small" />
      <Pagination {...args} size="md" label="Medium" />
    </div>
  ),
  play: async ({ canvas }) => {
    const small = canvas.getByRole("navigation", { name: "Small" }).querySelector("button")!;
    const medium = canvas.getByRole("navigation", { name: "Medium" }).querySelector("button")!;
    await expect(small.getBoundingClientRect().height).toBe(32);
    await expect(medium.getBoundingClientRect().height).toBe(40);
  },
};

/** The current page and the controls in dark mode, so axe checks the dark colors. */
export const DarkMode: Story = {
  args: { page: 4 },
  globals: { theme: "dark" },
  render: (args) => (
    <div className="rounded-lg bg-canvas p-6">
      <Pagination {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await expect(canvas.getByRole("button", { name: "Page 4" })).toHaveAttribute("aria-current", "page");
  },
};

/** The page list keeps the same length as the current page moves. */
export const ItemsHelper: Story = {
  play: async () => {
    await expect(getPaginationItems(1, 10)).toEqual([1, 2, 3, 4, 5, "ellipsis", 10]);
    await expect(getPaginationItems(5, 10)).toEqual([1, "ellipsis", 4, 5, 6, "ellipsis", 10]);
    await expect(getPaginationItems(10, 10)).toEqual([1, "ellipsis", 6, 7, 8, 9, 10]);
    await expect(getPaginationItems(3, 5)).toEqual([1, 2, 3, 4, 5]);
    await expect(getPaginationItems(1, 1)).toEqual([1]);
    await expect(getPaginationItems(1, 0)).toEqual([]);
    await expect(getPaginationItems(10, 20, 2, 2)).toEqual([1, 2, "ellipsis", 8, 9, 10, 11, 12, "ellipsis", 19, 20]);
  },
};

const navRef = createRef<HTMLElement>();

/** Native props and `ref` reach the `<nav>`, and the project's `className` is added to it. */
export const NativePropsAndClassName: Story = {
  render: (args) => <Pagination {...args} ref={navRef} id="results-pages" className="justify-self-center" />,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation");
    await expect(navRef.current).toBe(nav);
    await expect(nav).toHaveAttribute("id", "results-pages");
    await expect(nav).toHaveClass("justify-self-center");
  },
};
