import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import { ActionBar } from "../action-bar/ActionBar";
import { Button } from "../button/Button";
import { Checkbox } from "../checkbox/Checkbox";
import { Table, type TableRootProps } from "./Table";

const invoices = [
  { id: "INV-001", customer: "Acme Corp", status: "Paid", amount: 1250 },
  { id: "INV-002", customer: "Globex", status: "Pending", amount: 340.5 },
  { id: "INV-003", customer: "Initech", status: "Paid", amount: 12_980 },
  { id: "INV-004", customer: "Umbrella", status: "Overdue", amount: 75 },
];

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function InvoiceRows() {
  return invoices.map((invoice) => (
    <Table.Row key={invoice.id}>
      <Table.Cell>{invoice.id}</Table.Cell>
      <Table.Cell>{invoice.customer}</Table.Cell>
      <Table.Cell>{invoice.status}</Table.Cell>
      <Table.Cell numeric>{currency.format(invoice.amount)}</Table.Cell>
    </Table.Row>
  ));
}

function InvoiceHeader() {
  return (
    <Table.Header>
      <Table.Row>
        <Table.HeaderCell>Invoice</Table.HeaderCell>
        <Table.HeaderCell>Customer</Table.HeaderCell>
        <Table.HeaderCell>Status</Table.HeaderCell>
        <Table.HeaderCell numeric>Amount</Table.HeaderCell>
      </Table.Row>
    </Table.Header>
  );
}

const meta = {
  title: "Display/Table",
  component: Table.Root,
  render: (args: TableRootProps) => (
    <Table.Root {...args}>
      <InvoiceHeader />
      <Table.Body>
        <InvoiceRows />
      </Table.Body>
    </Table.Root>
  ),
} satisfies Meta<typeof Table.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Column headers, body rows with dividers, and a highlight on the row under the pointer. */
export const Basic: Story = {
  play: async ({ canvas }) => {
    const table = canvas.getByRole("table");
    await expect(canvas.getAllByRole("columnheader")).toHaveLength(4);
    await expect(canvas.getByRole("columnheader", { name: "Invoice" })).toHaveAttribute("scope", "col");
    await expect(canvas.getAllByRole("row")).toHaveLength(5);
    // The table fits, so its container is not a tab stop.
    await expect(table.parentElement).not.toHaveAttribute("tabindex");
    await expect(table.parentElement).not.toHaveAttribute("role");
    await expect(canvas.getAllByRole("row")[1]).toHaveClass("hover:bg-muted");
  },
};

/** The caption is the table's title: screen readers announce it with the table. */
export const WithCaption: Story = {
  render: (args: TableRootProps) => (
    <Table.Root {...args}>
      <Table.Caption>Invoices from December</Table.Caption>
      <InvoiceHeader />
      <Table.Body>
        <InvoiceRows />
      </Table.Body>
    </Table.Root>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("table", { name: "Invoices from December" })).toBeVisible();
  },
};

/** `numeric` lines the digits up (`tabular-nums`) and aligns them to the end. A footer holds the total. */
export const NumericColumns: Story = {
  render: (args: TableRootProps) => (
    <Table.Root {...args}>
      <Table.Caption>Invoices from December</Table.Caption>
      <InvoiceHeader />
      <Table.Body>
        <InvoiceRows />
      </Table.Body>
      <Table.Footer>
        <Table.Row>
          <Table.HeaderCell colSpan={3}>Total</Table.HeaderCell>
          <Table.Cell numeric>{currency.format(invoices.reduce((sum, invoice) => sum + invoice.amount, 0))}</Table.Cell>
        </Table.Row>
      </Table.Footer>
    </Table.Root>
  ),
  play: async ({ canvas }) => {
    const amount = canvas.getByRole("cell", { name: "$12,980.00" });
    await expect(amount).toHaveClass("tabular-nums", "text-end");
    await expect(canvas.getByRole("columnheader", { name: "Amount" })).toHaveClass("text-end");
    await expect(canvas.getByRole("cell", { name: "$14,645.50" })).toHaveClass("font-medium");
  },
};

const stats = [
  { name: "Great Sword", attack: 1300, affinity: 0, sharpness: "Blue" },
  { name: "Long Sword", attack: 990, affinity: 10, sharpness: "White" },
  { name: "Bow", attack: 280, affinity: 15, sharpness: "—" },
];

/** A `Table.HeaderCell` in the body heads its row (`scope="row"`), so each value is announced with its row. */
export const RowHeaders: Story = {
  render: (args: TableRootProps) => (
    <Table.Root {...args}>
      <Table.Caption>Weapon stats</Table.Caption>
      <Table.Header>
        <Table.Row>
          <Table.HeaderCell>Weapon</Table.HeaderCell>
          <Table.HeaderCell numeric>Attack</Table.HeaderCell>
          <Table.HeaderCell numeric>Affinity</Table.HeaderCell>
          <Table.HeaderCell>Sharpness</Table.HeaderCell>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {stats.map((weapon) => (
          <Table.Row key={weapon.name}>
            <Table.HeaderCell>{weapon.name}</Table.HeaderCell>
            <Table.Cell numeric>{weapon.attack}</Table.Cell>
            <Table.Cell numeric>{weapon.affinity}%</Table.Cell>
            <Table.Cell>{weapon.sharpness}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  ),
  play: async ({ canvas }) => {
    const rowHeader = canvas.getByRole("rowheader", { name: "Long Sword" });
    await expect(rowHeader).toHaveAttribute("scope", "row");
    await expect(canvas.getAllByRole("rowheader")).toHaveLength(3);
  },
};

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const regions = ["North", "South", "East", "West"];

function WideTable(args: TableRootProps) {
  return (
    <div className="w-96">
      <Table.Root {...args}>
        <Table.Caption>Sales by region</Table.Caption>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>Region</Table.HeaderCell>
            {months.map((month) => (
              <Table.HeaderCell key={month} numeric>
                {month}
              </Table.HeaderCell>
            ))}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {regions.map((region, row) => (
            <Table.Row key={region}>
              <Table.HeaderCell>{region}</Table.HeaderCell>
              {months.map((month, column) => (
                <Table.Cell key={month} numeric>
                  {(row + 1) * 100 + column * 7}
                </Table.Cell>
              ))}
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </div>
  );
}

/**
 * `stickyFirstColumn` keeps the row names in view while the table scrolls. A table wider
 * than its container becomes a focusable region named by its caption, so keyboard users
 * can reach it with Tab and scroll it with the arrow keys.
 */
export const StickyFirstColumn: Story = {
  args: { stickyFirstColumn: true },
  render: (args: TableRootProps) => <WideTable {...args} />,
  play: async ({ canvas }) => {
    const region = await canvas.findByRole("region", { name: "Sales by region" });
    await expect(region).toHaveAttribute("tabindex", "0");
    await userEvent.tab();
    await expect(region).toHaveFocus();

    const rowHeader = canvas.getByRole("rowheader", { name: "North" });
    await expect(rowHeader).toHaveClass("first:sticky", "first:bg-surface");
    const start = rowHeader.getBoundingClientRect().left;
    region.scrollLeft = region.scrollWidth;
    await waitFor(() => expect(region.scrollLeft).toBeGreaterThan(0));
    // The sticky cell stays where it was while the rest of the row moves.
    await expect(rowHeader.getBoundingClientRect().left).toBe(start);
  },
};

/** Without a caption, `label` names the scroll region. */
export const LabelledScrollRegion: Story = {
  args: { label: "Regional sales" },
  render: (args: TableRootProps) => (
    <div className="w-80">
      <Table.Root {...args}>
        <Table.Header>
          <Table.Row>
            {months.map((month) => (
              <Table.HeaderCell key={month} numeric>
                {month}
              </Table.HeaderCell>
            ))}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            {months.map((month, column) => (
              <Table.Cell key={month} numeric>
                {column * 11}
              </Table.Cell>
            ))}
          </Table.Row>
        </Table.Body>
      </Table.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const region = await canvas.findByRole("region", { name: "Regional sales" });
    await expect(region).not.toHaveAttribute("aria-labelledby");
  },
};

/** `density="compact"` shrinks the cell padding, for dense data. */
export const Compact: Story = {
  args: { density: "compact" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("cell", { name: "Acme Corp" })).toHaveClass("py-1.5", "px-3");
    await expect(canvas.getByRole("columnheader", { name: "Customer" })).toHaveClass("py-1.5");
  },
};

/** No rows: one cell spans every column with a message. The table has no built-in empty state. */
export const EmptyState: Story = {
  render: (args: TableRootProps) => (
    <Table.Root {...args}>
      <InvoiceHeader />
      <Table.Body>
        <Table.Row>
          <Table.Cell colSpan={4} align="center" className="py-8 text-fg-muted">
            No invoices yet.
          </Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table.Root>
  ),
  args: { highlightOnHover: false },
  play: async ({ canvas }) => {
    const cell = canvas.getByRole("cell", { name: "No invoices yet." });
    await expect(cell).toHaveAttribute("colspan", "4");
    await expect(cell).toHaveClass("text-center", "py-8");
    await expect(canvas.getAllByRole("row")[1]).not.toHaveClass("hover:bg-muted");
  },
};

const resistances = [
  { monster: "Rathalos", values: [0, 3, 1, 2, 0] },
  { monster: "Gore Magala", values: [2, 1, 3, 0, 2] },
  { monster: "Arkveld", values: [1, 0, 2, 3, 1] },
];

/** Cells take `style`, so the host can paint each one, here a heatmap mixed from a semantic color. */
export const PerCellBackground: Story = {
  render: (args: TableRootProps) => (
    <Table.Root {...args}>
      <Table.Caption>Elemental weakness (stars)</Table.Caption>
      <Table.Header>
        <Table.Row>
          <Table.HeaderCell>Monster</Table.HeaderCell>
          {["Fire", "Water", "Thunder", "Ice", "Dragon"].map((element) => (
            <Table.HeaderCell key={element} align="center">
              {element}
            </Table.HeaderCell>
          ))}
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {resistances.map(({ monster, values }) => (
          <Table.Row key={monster}>
            <Table.HeaderCell>{monster}</Table.HeaderCell>
            {values.map((value, index) => (
              <Table.Cell
                key={index}
                align="center"
                numeric
                style={{
                  backgroundColor: `color-mix(in oklch, var(--mz-color-primary-subtle) ${value * 33}%, transparent)`,
                }}
              >
                {value}
              </Table.Cell>
            ))}
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  ),
  play: async ({ canvas }) => {
    const cells = canvas.getAllByRole("cell", { name: "3" });
    await expect(cells[0]?.style.backgroundColor).not.toBe("");
    // An explicit `align` wins over the end alignment of `numeric`.
    await expect(cells[0]).toHaveClass("text-center", "tabular-nums");
  },
};

function SelectableInvoices(args: TableRootProps) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const allSelected = selected.size === invoices.length;
  const someSelected = selected.size > 0 && !allSelected;

  function toggle(id: string, checked: boolean) {
    setSelected((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  return (
    <div className="flex flex-col">
      <Table.Root {...args}>
        <Table.Caption>Invoices</Table.Caption>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell className="w-px">
              <Checkbox
                aria-label="Select all invoices"
                checked={allSelected}
                indeterminate={someSelected}
                onCheckedChange={(checked) => setSelected(checked ? new Set(invoices.map(({ id }) => id)) : new Set())}
              />
            </Table.HeaderCell>
            <Table.HeaderCell>Invoice</Table.HeaderCell>
            <Table.HeaderCell>Customer</Table.HeaderCell>
            <Table.HeaderCell numeric>Amount</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {invoices.map((invoice) => (
            <Table.Row key={invoice.id} selected={selected.has(invoice.id)}>
              <Table.Cell>
                <Checkbox
                  aria-label={`Select ${invoice.id}`}
                  checked={selected.has(invoice.id)}
                  onCheckedChange={(checked) => toggle(invoice.id, checked)}
                />
              </Table.Cell>
              <Table.Cell>{invoice.id}</Table.Cell>
              <Table.Cell>{invoice.customer}</Table.Cell>
              <Table.Cell numeric>{currency.format(invoice.amount)}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
      {selected.size > 0 && (
        <ActionBar position="static" align="between" role="group" aria-label="Bulk actions">
          <p className="text-sm" aria-live="polite">
            {selected.size} selected
          </p>
          <Button size="sm" variant="secondary" onClick={() => setSelected(new Set())}>
            Clear selection
          </Button>
        </ActionBar>
      )}
    </div>
  );
}

/**
 * Row selection, built by the host: the table keeps no selection state (ADR 0022). A
 * `Checkbox` in the first cell of each row, named by `aria-label`, toggles the row, and
 * `selected` on `Table.Row` tints it. The header checkbox selects every row and shows the
 * mixed state (`indeterminate`) when only some are selected. An `ActionBar` with the bulk
 * actions appears while there is a selection.
 */
export const RowSelection: Story = {
  render: (args: TableRootProps) => <SelectableInvoices {...args} />,
  play: async ({ canvas }) => {
    const selectAll = canvas.getByRole("checkbox", { name: "Select all invoices" });
    const first = canvas.getByRole("checkbox", { name: "Select INV-001" });
    const firstRow = canvas.getAllByRole("row")[1]!;
    await expect(canvas.queryByRole("group", { name: "Bulk actions" })).toBeNull();
    await expect(firstRow).not.toHaveAttribute("data-selected");

    await userEvent.click(first);
    await expect(first).toBeChecked();
    await expect(firstRow).toHaveAttribute("data-selected");
    await expect(firstRow).toHaveClass("bg-primary-subtle");
    await expect(selectAll).toHaveAttribute("aria-checked", "mixed");
    await expect(canvas.getByRole("group", { name: "Bulk actions" })).toHaveTextContent("1 selected");

    // Keyboard: Space on the header checkbox selects every row.
    selectAll.focus();
    await userEvent.keyboard(" ");
    await expect(selectAll).toBeChecked();
    for (const checkbox of canvas.getAllByRole("checkbox", { name: /^Select INV/ })) {
      await expect(checkbox).toBeChecked();
    }
    await expect(canvas.getByRole("group", { name: "Bulk actions" })).toHaveTextContent("4 selected");

    // Tab moves from the header checkbox to the first row's checkbox.
    await userEvent.tab();
    await expect(first).toHaveFocus();

    await userEvent.click(canvas.getByRole("button", { name: "Clear selection" }));
    await expect(selectAll).not.toBeChecked();
    await expect(selectAll).not.toHaveAttribute("aria-checked", "mixed");
    await waitFor(() => expect(canvas.queryByRole("group", { name: "Bulk actions" })).toBeNull());
  },
};

/** A selected row keeps its tint in the sticky first column, also in dark mode. */
export const RowSelectionDarkMode: Story = {
  globals: { theme: "dark" },
  args: { stickyFirstColumn: true },
  render: (args: TableRootProps) => (
    <div className="bg-canvas p-4">
      <Table.Root {...args} label="Selected invoices">
        <InvoiceHeader />
        <Table.Body>
          {invoices.map((invoice, index) => (
            <Table.Row key={invoice.id} selected={index === 1}>
              <Table.Cell>{invoice.id}</Table.Cell>
              <Table.Cell>{invoice.customer}</Table.Cell>
              <Table.Cell>{invoice.status}</Table.Cell>
              <Table.Cell numeric>{currency.format(invoice.amount)}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const row = canvas.getAllByRole("row")[2]!;
    const firstCell = row.querySelector("td")!;
    await expect(row).toHaveAttribute("data-selected");
    // The sticky cell paints the row's tint, not the plain surface. The row's color
    // transitions when the theme switches, so wait for it to settle.
    await waitFor(() =>
      expect(getComputedStyle(firstCell).backgroundColor).toBe(getComputedStyle(row).backgroundColor),
    );
  },
};

/** The sticky first column and the row highlight in dark mode. */
export const DarkMode: Story = {
  globals: { theme: "dark" },
  args: { stickyFirstColumn: true },
  render: (args: TableRootProps) => (
    <div className="bg-canvas p-4">
      <WideTable {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("region", { name: "Sales by region" })).toBeInTheDocument();
    await expect(document.documentElement.dataset.theme).toBe("dark");
  },
};
