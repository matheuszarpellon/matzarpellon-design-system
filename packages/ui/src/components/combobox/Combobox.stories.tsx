import type { Meta, StoryObj } from "@storybook/react-vite";
import { Search } from "lucide-react";
import { useRef, useState, type CSSProperties } from "react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import { Field } from "../field/Field";
import { reducedMotionDeclarations } from "../../test/reducedMotion";
import { Combobox, type ComboboxRootProps } from "./Combobox";

interface Monster {
  value: string;
  label: string;
  title: string;
  kind: string;
}

const monsters: Monster[] = [
  { value: "arkveld", label: "Arkveld", title: "White Wraith", kind: "Flying wyvern · Dragon" },
  { value: "balahara", label: "Balahara", title: "Sand Serpent", kind: "Leviathan · Water" },
  { value: "chatacabra", label: "Chatacabra", title: "Tongue Toad", kind: "Amphibian · Water" },
  { value: "doshaguma", label: "Doshaguma", title: "Pack Leader", kind: "Fanged beast · Fire" },
  { value: "rathalos", label: "Rathalos", title: "King of the Skies", kind: "Flying wyvern · Fire" },
  { value: "rathian", label: "Rathian", title: "Queen of the Land", kind: "Flying wyvern · Fire" },
  { value: "rey-dau", label: "Rey Dau", title: "Thunder Wyvern", kind: "Flying wyvern · Thunder" },
  { value: "uth-duna", label: "Uth Duna", title: "Veiled Leviathan", kind: "Leviathan · Water" },
];

/** A ranking the host computes itself: names that start with the query come first. */
function rank(items: Monster[], query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return items
    .map((item) => {
      const name = item.label.toLowerCase();
      const score = name.startsWith(q) ? 2 : name.includes(q) || item.title.toLowerCase().includes(q) ? 1 : 0;
      return { item, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label))
    .map(({ item }) => item);
}

function MonsterItem({ monster }: { monster: Monster }) {
  return (
    <Combobox.Item value={monster}>
      <Combobox.ItemText>{monster.label}</Combobox.ItemText>
    </Combobox.Item>
  );
}

const meta = {
  title: "Forms/Combobox",
  component: Combobox.Root,
  args: {
    onItemSelect: fn(),
    onValueChange: fn(),
    onOpenChange: fn(),
  },
  render: (args) => (
    <div className="w-80">
      <Combobox.Root {...args} items={monsters}>
        <Combobox.Input aria-label="Search monsters" placeholder="Search…" startAdornment={<Search />} />
        <Combobox.Content>
          <Combobox.Empty>No results</Combobox.Empty>
          <Combobox.List>{(monster: Monster) => <MonsterItem key={monster.value} monster={monster} />}</Combobox.List>
        </Combobox.Content>
      </Combobox.Root>
    </div>
  ),
} satisfies Meta<ComboboxRootProps>;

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

/**
 * A static list filtered by the component. The list opens only once the user types, and
 * only the matching items are shown.
 */
export const Default: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Search monsters" });
    await userEvent.click(input);
    await expect(queryListbox()).toBeNull();
    await expect(input).toHaveAttribute("aria-expanded", "false");

    await userEvent.type(input, "rat");
    const listbox = await screen.findByRole("listbox");
    await expect(input).toHaveAttribute("aria-expanded", "true");
    await expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["Rathalos", "Rathian"]);
    // The positioner sits on the popover layer (`--mz-z-index-popover`), above a Dialog.
    const layer = getComputedStyle(document.documentElement).getPropertyValue("--mz-z-index-popover").trim();
    await expect(getComputedStyle(popupOf(listbox).parentElement!).zIndex).toBe(layer);
    // The list is as wide as the input box.
    const box = input.parentElement!.getBoundingClientRect();
    await waitFor(() => expect(popupOf(listbox).getBoundingClientRect().width).toBeCloseTo(box.width, 0));

    // Clearing the text closes the list.
    await userEvent.clear(input);
    await waitFor(() => expect(queryListbox()).toBeNull());
  },
};

/**
 * ArrowDown and ArrowUp move the highlight while the focus stays in the input
 * (`aria-activedescendant`). Enter chooses the highlighted item, which calls
 * `onItemSelect` and closes the list. Escape closes the list without choosing.
 */
export const Keyboard: Story = {
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Search monsters" });
    await userEvent.click(input);
    await userEvent.keyboard("ra");
    await screen.findByRole("listbox");
    await expect(input).not.toHaveAttribute("aria-activedescendant");

    await userEvent.keyboard("{ArrowDown}");
    await expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Balahara",
      "Chatacabra",
      "Rathalos",
      "Rathian",
    ]);
    const [balahara, chatacabra] = screen.getAllByRole("option");
    await waitFor(() => expect(input).toHaveAttribute("aria-activedescendant", balahara!.id));
    await expect(balahara).toHaveAttribute("data-highlighted");
    await expect(input).toHaveFocus();

    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(input).toHaveAttribute("aria-activedescendant", chatacabra!.id));
    await expect(balahara).not.toHaveAttribute("data-highlighted");
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(() => expect(input).toHaveAttribute("aria-activedescendant", balahara!.id));

    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(queryListbox()).toBeNull());
    await expect(args.onItemSelect).toHaveBeenCalledTimes(1);
    await expect(args.onItemSelect).toHaveBeenLastCalledWith(monsters[1], expect.anything());
    await expect(input).toHaveFocus();
    // Choosing writes the item's label in the input.
    await expect(input).toHaveValue("Balahara");

    await userEvent.clear(input);
    await userEvent.keyboard("rath");
    await screen.findByRole("listbox");
    await userEvent.keyboard("{ArrowDown}{Escape}");
    await waitFor(() => expect(queryListbox()).toBeNull());
    await expect(input).toHaveFocus();
    await expect(args.onItemSelect).toHaveBeenCalledTimes(1);
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: "escape-key" }),
    );
  },
};

type LoadState = "idle" | "loading" | "error" | "ready";

/**
 * A host search: it loads its index on the first focus (here with a simulated delay),
 * ranks the results itself and passes them with `filter={null}`. The status announces
 * the loading, the error or the result count.
 */
function HostSearch({ fail = false, ...props }: ComboboxRootProps<Monster> & { fail?: boolean }) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<Monster[]>([]);
  const [load, setLoad] = useState<LoadState>("idle");
  const started = useRef(false);

  function loadIndex() {
    if (started.current) return;
    started.current = true;
    setLoad("loading");
    setTimeout(() => {
      if (fail) {
        setLoad("error");
      } else {
        setIndex(monsters);
        setLoad("ready");
      }
    }, 300);
  }

  const results = load === "ready" ? rank(index, query) : [];
  const status = {
    idle: "",
    loading: "Loading the search index…",
    error: "Could not load the search index.",
    ready: `${results.length} ${results.length === 1 ? "result" : "results"}`,
  }[load];

  return (
    <div className="w-96">
      <Combobox.Root
        {...props}
        items={results}
        filter={null}
        value={query}
        onValueChange={(value, details) => {
          setQuery(value);
          props.onValueChange?.(value, details);
        }}
      >
        <Combobox.Input
          aria-label="Search the database"
          placeholder="Monsters, weapons, items…"
          startAdornment={<Search />}
          onFocus={loadIndex}
        />
        <Combobox.Content>
          <Combobox.Status tone={load === "error" ? "danger" : "neutral"} srOnly={load === "ready"}>
            {status}
          </Combobox.Status>
          <Combobox.Empty>{load === "ready" && "No monsters match your search."}</Combobox.Empty>
          <Combobox.List>
            {(monster: Monster) => (
              <Combobox.Item key={monster.value} value={monster}>
                <Combobox.ItemText>
                  <strong className="font-semibold">{monster.label}</strong> · {monster.title}
                </Combobox.ItemText>
                <Combobox.ItemDescription>{monster.kind}</Combobox.ItemDescription>
              </Combobox.Item>
            )}
          </Combobox.List>
        </Combobox.Content>
      </Combobox.Root>
    </div>
  );
}

/**
 * Results loaded and filtered by the host. While loading, the status says so; once
 * loaded, the host's ranking puts names that start with the query first, and a
 * screen-reader-only status announces the count.
 */
export const HostFilteredAsync: Story = {
  render: (args) => <HostSearch {...(args as ComboboxRootProps<Monster>)} />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Search the database" });
    await userEvent.click(input);
    await userEvent.keyboard("ra");
    await screen.findByRole("listbox");
    const status = screen.getAllByRole("status")[0]!;
    await expect(status).toHaveTextContent("Loading the search index…");
    // No "no results" message while loading.
    await expect(screen.queryByText("No monsters match your search.")).toBeNull();

    await waitFor(() => expect(screen.getAllByRole("option").length).toBeGreaterThan(0));
    // Host ranking: names starting with "ra" first, then other matches (in the name or the title).
    await expect(screen.getAllByRole("option").map((option) => option.querySelector("strong")!.textContent)).toEqual(
      ["Rathalos", "Rathian", "Arkveld", "Balahara", "Chatacabra"],
    );
    await expect(status).toHaveTextContent("5 results");
    await expect(status).toHaveClass("sr-only");

    await userEvent.keyboard("th");
    await waitFor(() => expect(status).toHaveTextContent("2 results"));
  },
};

/** When loading fails, the status shows the error in the danger color and announces it. */
export const ErrorState: Story = {
  render: (args) => <HostSearch {...(args as ComboboxRootProps<Monster>)} fail />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Search the database" });
    await userEvent.click(input);
    await userEvent.keyboard("rath");
    const status = (await screen.findAllByRole("status"))[0]!;
    await waitFor(() => expect(status).toHaveTextContent("Could not load the search index."));
    await expect(status).not.toHaveClass("sr-only");
    await expect(screen.queryAllByRole("option")).toHaveLength(0);
    await expect(screen.queryByText("No monsters match your search.")).toBeNull();
  },
};

/** `Combobox.Empty` shows (and announces) its message when nothing matches. */
export const NoResults: Story = {
  render: (args) => <HostSearch {...(args as ComboboxRootProps<Monster>)} />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Search the database" });
    await userEvent.click(input);
    await userEvent.keyboard("zz");
    await screen.findByRole("listbox");
    await expect(await screen.findByText("No monsters match your search.")).toBeVisible();
    await expect(screen.getAllByRole("status")[0]!).toHaveTextContent("0 results");
    await expect(screen.queryAllByRole("option")).toHaveLength(0);
  },
};

/**
 * Items hold any content. `Combobox.ItemText` is the main line and
 * `Combobox.ItemDescription` a muted second line; all of the text names the option.
 */
export const RichItems: Story = {
  render: (args) => (
    <div className="w-96">
      <Combobox.Root {...args} items={monsters}>
        <Combobox.Input aria-label="Search monsters" placeholder="Search…" startAdornment={<Search />} />
        <Combobox.Content>
          <Combobox.Empty>No results</Combobox.Empty>
          <Combobox.List>
            {(monster: Monster) => (
              <Combobox.Item key={monster.value} value={monster}>
                <Combobox.ItemText>
                  <strong className="font-semibold">{monster.label}</strong> · {monster.title}
                </Combobox.ItemText>
                <Combobox.ItemDescription>{monster.kind}</Combobox.ItemDescription>
              </Combobox.Item>
            )}
          </Combobox.List>
        </Combobox.Content>
      </Combobox.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Search monsters" }));
    await userEvent.keyboard("rey");
    const option = await screen.findByRole("option", { name: "Rey Dau · Thunder Wyvern Flying wyvern · Thunder" });
    await waitFor(() => expect(option).toBeVisible());
  },
};

/** The `xl` size: a 64px search box with large text, for a home page. */
export const LargeSize: Story = {
  render: (args) => (
    <div className="w-xl">
      <Combobox.Root {...args} items={monsters}>
        <Combobox.Input size="xl" aria-label="Search monsters" placeholder="Search…" startAdornment={<Search />} />
        <Combobox.Content>
          <Combobox.Empty>No results</Combobox.Empty>
          <Combobox.List>{(monster: Monster) => <MonsterItem key={monster.value} monster={monster} />}</Combobox.List>
        </Combobox.Content>
      </Combobox.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Search monsters" });
    const box = input.parentElement!;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    await expect(box.getBoundingClientRect().height).toBe(4 * rem);
    const xl = getComputedStyle(document.documentElement).getPropertyValue("--mz-font-size-xl").trim();
    await expect(parseFloat(getComputedStyle(box).fontSize)).toBe(parseFloat(xl) * rem);
    await userEvent.click(input);
    await userEvent.keyboard("ar");
    await expect(await screen.findByRole("option", { name: "Arkveld" })).toBeInTheDocument();
  },
};

/** The input heights: `sm`, `md` and `lg` match `Input`, `xl` is the large search box. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex w-96 flex-col gap-4">
      {(["sm", "md", "lg", "xl"] as const).map((size) => (
        <Combobox.Root key={size} {...args} items={monsters}>
          <Combobox.Input size={size} aria-label={`Search, size ${size}`} placeholder={`Size ${size}`} startAdornment={<Search />} />
          <Combobox.Content>
            <Combobox.List>{(monster: Monster) => <MonsterItem key={monster.value} monster={monster} />}</Combobox.List>
          </Combobox.Content>
        </Combobox.Root>
      ))}
    </div>
  ),
};

/**
 * Inside a `Field.Root`, the input is named by the label and described by the
 * description, and announces `required`.
 */
export const InField: Story = {
  render: (args) => (
    <Field.Root required className="w-80">
      <Field.Label>Monster</Field.Label>
      <Combobox.Root {...args} items={monsters}>
        <Combobox.Input placeholder="Search…" />
        <Combobox.Content>
          <Combobox.Empty>No results</Combobox.Empty>
          <Combobox.List>{(monster: Monster) => <MonsterItem key={monster.value} monster={monster} />}</Combobox.List>
        </Combobox.Content>
      </Combobox.Root>
      <Field.Description>Type part of the name.</Field.Description>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Monster" });
    await expect(input).toHaveAccessibleDescription("Type part of the name.");
    await expect(input).toBeRequired();
    await userEvent.click(canvas.getByText("Monster"));
    await expect(input).toHaveFocus();
  },
};

function NavigatingSearch(props: ComboboxRootProps<Monster>) {
  const [location, setLocation] = useState("/");
  return (
    <div className="flex w-80 flex-col gap-2">
      <Combobox.Root
        {...props}
        items={monsters}
        onItemSelect={(monster, event) => {
          setLocation(`/monsters/${monster.value}`);
          props.onItemSelect?.(monster, event);
        }}
      >
        <Combobox.Input aria-label="Search monsters" placeholder="Search…" startAdornment={<Search />} />
        <Combobox.Content>
          <Combobox.Empty>No results</Combobox.Empty>
          <Combobox.List>{(monster: Monster) => <MonsterItem key={monster.value} monster={monster} />}</Combobox.List>
        </Combobox.Content>
      </Combobox.Root>
      <p className="text-sm text-fg-muted">
        Current page: <code>{location}</code>
      </p>
    </div>
  );
}

/**
 * Choosing an item calls `onItemSelect` with the item, where the host navigates (here a
 * fake router shows the new path). Nothing stays selected.
 */
export const SelectNavigates: Story = {
  render: (args) => <NavigatingSearch {...(args as ComboboxRootProps<Monster>)} />,
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Search monsters" });
    await userEvent.click(input);
    await userEvent.keyboard("uth");
    await userEvent.click(await screen.findByRole("option", { name: "Uth Duna" }));
    await waitFor(() => expect(queryListbox()).toBeNull());
    await expect(canvas.getByText("/monsters/uth-duna")).toBeVisible();
    await expect(args.onItemSelect).toHaveBeenCalledWith(monsters[7], expect.anything());
    await expect(input).toHaveFocus();
  },
};

/** A disabled item stays reachable with the arrows but cannot be chosen. */
export const DisabledItem: Story = {
  render: (args) => (
    <div className="w-80">
      <Combobox.Root {...args} items={monsters}>
        <Combobox.Input aria-label="Search monsters" placeholder="Search…" />
        <Combobox.Content>
          <Combobox.List>
            {(monster: Monster) => (
              <Combobox.Item key={monster.value} value={monster} disabled={monster.value === "rathalos"}>
                <Combobox.ItemText>{monster.label}</Combobox.ItemText>
              </Combobox.Item>
            )}
          </Combobox.List>
        </Combobox.Content>
      </Combobox.Root>
    </div>
  ),
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Search monsters" }));
    await userEvent.keyboard("rathal");
    const rathalos = await screen.findByRole("option", { name: "Rathalos" });
    await expect(rathalos).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(rathalos);
    await expect(args.onItemSelect).not.toHaveBeenCalled();
  },
};

/** Grouped items, each group named by a `Combobox.GroupLabel` and split by a `Combobox.Separator`. */
export const Groups: Story = {
  render: (args) => {
    const groups = [
      { value: "Flying wyverns", items: monsters.filter((m) => m.kind.startsWith("Flying")) },
      { value: "Leviathans", items: monsters.filter((m) => m.kind.startsWith("Leviathan")) },
    ];
    return (
      <div className="w-80">
        <Combobox.Root {...args} items={groups}>
          <Combobox.Input aria-label="Search monsters" placeholder="Search…" />
          <Combobox.Content>
            <Combobox.Empty>No results</Combobox.Empty>
            <Combobox.List>
              {(group: (typeof groups)[number], index: number) => (
                <Combobox.Group key={group.value} items={group.items}>
                  {index > 0 && <Combobox.Separator />}
                  <Combobox.GroupLabel>{group.value}</Combobox.GroupLabel>
                  <Combobox.Collection>
                    {(monster: Monster) => <MonsterItem key={monster.value} monster={monster} />}
                  </Combobox.Collection>
                </Combobox.Group>
              )}
            </Combobox.List>
          </Combobox.Content>
        </Combobox.Root>
      </div>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Search monsters" }));
    await userEvent.keyboard("a");
    const leviathans = await screen.findByRole("group", { name: "Leviathans" });
    await expect(leviathans).toContainElement(screen.getByRole("option", { name: "Balahara" }));
    await expect(screen.getByRole("group", { name: "Flying wyverns" })).toContainElement(
      screen.getByRole("option", { name: "Rathalos" }),
    );
  },
};

/**
 * The list fades and scales in and out with CSS transitions, which are turned off when
 * the user prefers reduced motion.
 */
export const ReducedMotion: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Search monsters" }));
    await userEvent.keyboard("ra");
    const popup = popupOf(await screen.findByRole("listbox"));
    await expect(getComputedStyle(popup).transitionProperty).not.toBe("none");
    await expect(reducedMotionDeclarations(popup)).toMatchObject({ "transition-property": "none" });
  },
};

/** The input and the open list with rich items and a highlighted option in dark mode. */
export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: (args) => <HostSearch {...(args as ComboboxRootProps<Monster>)} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Search the database" }));
    await userEvent.keyboard("rath");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(2));
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(screen.getAllByRole("option")[0]).toHaveAttribute("data-highlighted"));
  },
};

/**
 * Sem `size`, o campo tem o tamanho `md`: a mesma altura (40px), o mesmo texto e o mesmo
 * espaçamento lateral do `size="md"` explícito.
 */
export const WithoutSize: Story = {
  render: (args) => (
    <div className="flex w-80 flex-col gap-4">
      {(["Default size", "Medium size"] as const).map((label) => (
        <Combobox.Root key={label} {...args} items={monsters}>
          <Combobox.Input
            size={label === "Medium size" ? "md" : undefined}
            aria-label={label}
            placeholder="Search…"
            startAdornment={<Search />}
          />
          <Combobox.Content>
            <Combobox.List>{(monster: Monster) => <MonsterItem key={monster.value} monster={monster} />}</Combobox.List>
          </Combobox.Content>
        </Combobox.Root>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const box = getComputedStyle(canvas.getByRole("combobox", { name: "Default size" }).parentElement!);
    const md = getComputedStyle(canvas.getByRole("combobox", { name: "Medium size" }).parentElement!);
    await expect(box.height).toBe("40px");
    for (const property of ["height", "fontSize", "lineHeight", "paddingLeft", "gap"] as const) {
      await expect(box[property]).toBe(md[property]);
    }
  },
};

function ThemedCombobox({ args, label }: { args: ComboboxRootProps; label: string }) {
  return (
    <Combobox.Root {...args} items={monsters}>
      <Combobox.Input aria-label={label} placeholder="Search…" startAdornment={<Search />} />
      <Combobox.Content>
        <Combobox.List>{(monster: Monster) => <MonsterItem key={monster.value} monster={monster} />}</Combobox.List>
      </Combobox.Content>
    </Combobox.Root>
  );
}

/**
 * Tokens do campo: o peso próprio (`--mz-control-combobox-font-weight`, por cima de
 * `--mz-control-font-weight`), a cor do placeholder e a sombra da caixa.
 */
export const ThemedKindTokens: Story = {
  render: (args) => (
    <div
      className="w-80"
      style={
        {
          "--mz-control-font-weight": "500",
          "--mz-control-combobox-font-weight": "700",
          "--mz-control-placeholder-color": "var(--mz-color-fg-default)",
          "--mz-control-shadow": "3px 3px 0 var(--mz-color-fg-default)",
        } as CSSProperties
      }
    >
      <ThemedCombobox args={args} label="Search monsters" />
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Search monsters" });
    const box = getComputedStyle(input.parentElement!);
    await expect(box.fontWeight).toBe("700");
    await expect(getComputedStyle(input, "::placeholder").color).toBe(box.color);
    await expect(box.boxShadow.endsWith(`${box.color} 3px 3px 0px 0px`)).toBe(true);
  },
};

/** Sem tema, o placeholder tem a cor apagada, não há sombra e o peso é o do texto em volta. */
export const DefaultKindTokens: Story = {
  render: (args) => (
    <div className="w-80 font-semibold">
      <ThemedCombobox args={args} label="Search monsters" />
      <span data-testid="muted" className="text-fg-muted" />
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Search monsters" });
    const box = getComputedStyle(input.parentElement!);
    await expect(box.fontWeight).toBe("600");
    await expect(getComputedStyle(input, "::placeholder").color).toBe(getComputedStyle(canvas.getByTestId("muted")).color);
    await expect(box.boxShadow).toMatch(/^rgba\(0, 0, 0, 0\) 0px 0px 0px 0px(, rgba\(0, 0, 0, 0\) 0px 0px 0px 0px)*$/);
  },
};

/** Um tema numa classe de uma área que muda a cor apagada chega ao placeholder. */
export const PlaceholderAreaTheme: Story = {
  render: (args) => (
    <>
      <style>{`.combobox-area-theme { --mz-color-fg-muted: var(--mz-color-fg-default); }`}</style>
      <div className="combobox-area-theme w-80">
        <ThemedCombobox args={args} label="Search monsters" />
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Search monsters" });
    await expect(getComputedStyle(input, "::placeholder").color).toBe(getComputedStyle(input.parentElement!).color);
  },
};
