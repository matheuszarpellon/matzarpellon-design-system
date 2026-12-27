import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef, type CSSProperties } from "react";
import { expect, within } from "storybook/test";
import { reducedMotionDeclarations } from "../../test/reducedMotion";
import { Progress, progressTones, type ProgressSegment } from "./Progress";

const meta = {
  title: "Feedback/Progress",
  component: Progress,
  args: {
    value: 40,
    label: "Uploading files",
  },
  render: (args) => (
    <div className="w-80">
      <Progress {...args} />
    </div>
  ),
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The track is the rounded child of the bar (Base UI also appends a hidden helper). */
function trackOf(bar: HTMLElement) {
  return Array.from(bar.children).find((child) => child.classList.contains("rounded-full")) as HTMLElement;
}

function indicatorOf(bar: HTMLElement) {
  return trackOf(bar).firstElementChild as HTMLElement;
}

/** A progress bar named by its label, with its value exposed to screen readers. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "Uploading files" });
    await expect(bar).toHaveAttribute("aria-valuenow", "40");
    await expect(bar).toHaveAttribute("aria-valuemin", "0");
    await expect(bar).toHaveAttribute("aria-valuemax", "100");
    // The indicator covers 40% of the track.
    const track = trackOf(bar);
    const ratio = indicatorOf(bar).getBoundingClientRect().width / track.getBoundingClientRect().width;
    await expect(ratio).toBeCloseTo(0.4, 2);
  },
};

/** `showValue` prints the formatted value next to the label. */
export const WithValue: Story = {
  args: { showValue: true, value: 72 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("72%")).toBeVisible();
  },
};

/** `value={null}`: an indeterminate bar, for work whose length is unknown. */
export const Indeterminate: Story = {
  args: { value: null, showValue: true, label: "Connecting" },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "Connecting" });
    await expect(bar).not.toHaveAttribute("aria-valuenow");
    await expect(bar).toHaveAttribute("data-indeterminate");
    // No value text while the length is unknown.
    await expect(canvas.queryByText(/%/)).toBeNull();
  },
};

/** At the maximum the bar is complete and fills the track. */
export const Complete: Story = {
  args: { value: 100, showValue: true, label: "Upload complete" },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "Upload complete" });
    await expect(bar).toHaveAttribute("data-complete");
    await expect(canvas.getByText("100%")).toBeVisible();
  },
};

/** Without a visible label, `aria-label` names the bar. */
export const WithoutVisibleLabel: Story = {
  args: { label: undefined, "aria-label": "Profile completion", value: 60, size: "sm" },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "Profile completion" });
    await expect(trackOf(bar).getBoundingClientRect().height).toBe(4);
  },
};

/**
 * `indeterminateStyle="empty"`: sem total conhecido, a trilha fica vazia e parada, em vez
 * da barra cheia pulsando.
 */
export const IndeterminateEmpty: Story = {
  args: { value: null, indeterminateStyle: "empty", label: "Clippings used" },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "Clippings used" });
    await expect(bar).not.toHaveAttribute("aria-valuenow");
    const indicator = indicatorOf(bar);
    await expect(getComputedStyle(indicator).visibility).toBe("hidden");
    await expect(getComputedStyle(indicator).animationName).toBe("none");
  },
};

/** As quatro espessuras: `sm` 4px, `md` 8px, `lg` 12px e `xl` 20px. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex w-80 flex-col gap-6">
      {(["sm", "md", "lg", "xl"] as const).map((size) => (
        <Progress key={size} {...args} size={size} label={`Size ${size}`} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const heights = { sm: 4, md: 8, lg: 12, xl: 20 };
    for (const [size, height] of Object.entries(heights)) {
      const bar = canvas.getByRole("progressbar", { name: `Size ${size}` });
      await expect(trackOf(bar).getBoundingClientRect().height).toBe(height);
    }
  },
};

/**
 * O tema muda a espessura de cada tamanho com os tokens opcionais
 * `--mz-progress-height-<tamanho>` (aqui num elemento em volta), por exemplo para uma barra
 * de 22px. Os outros tamanhos ficam como estão.
 */
export const ThemedHeights: Story = {
  render: (args) => (
    <div
      className="flex w-80 flex-col gap-6"
      style={{ "--mz-progress-height-xl": "1.375rem", "--mz-progress-height-sm": "2px" } as CSSProperties}
    >
      {(["sm", "md", "lg", "xl"] as const).map((size) => (
        <Progress key={size} {...args} size={size} label={`Size ${size}`} />
      ))}
      <Progress segments={[{ value: 30, tone: "primary", label: "Done" }]} size="xl" label="Stacked xl" />
    </div>
  ),
  play: async ({ canvas }) => {
    const heights = { sm: 2, md: 8, lg: 12, xl: 22 };
    for (const [size, height] of Object.entries(heights)) {
      const bar = canvas.getByRole("progressbar", { name: `Size ${size}` });
      await expect(trackOf(bar).getBoundingClientRect().height).toBe(height);
    }
    const stacked = canvas.getByRole("group", { name: "Stacked xl" });
    await expect(trackOf(stacked).getBoundingClientRect().height).toBe(22);
  },
};

/**
 * Um tema aplicado numa classe de uma área que muda só a unidade da grade
 * (`--mz-spacing-base`, de 4px para 5px): sem os tokens de altura, as quatro espessuras
 * acompanham a área, porque a reserva é lida na própria barra.
 */
export const AreaThemeHeights: Story = {
  render: (args) => (
    <>
      <style>{`.progress-area-grid { --mz-spacing-base: 0.3125rem; }`}</style>
      <div className="progress-area-grid flex w-80 flex-col gap-6">
        {(["sm", "md", "lg", "xl"] as const).map((size) => (
          <Progress key={size} {...args} size={size} label={`Size ${size}`} />
        ))}
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const heights = { sm: 5, md: 10, lg: 15, xl: 25 };
    for (const [size, height] of Object.entries(heights)) {
      const bar = canvas.getByRole("progressbar", { name: `Size ${size}` });
      await expect(trackOf(bar).getBoundingClientRect().height).toBe(height);
    }
  },
};

/**
 * `tone` pinta o indicador com os mesmos tons dos segmentos empilhados, por exemplo para
 * deixar uma barra de uso amarela perto do limite e vermelha quando ele acaba. A cor nunca
 * vem sozinha: acompanhe-a de um texto que diga o mesmo.
 */
export const Tones: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-6">
      {progressTones.map((tone) => (
        <Progress key={tone} value={40} tone={tone} label={`Tone ${tone}`} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const tone of progressTones) {
      const indicator = indicatorOf(canvas.getByRole("progressbar", { name: `Tone ${tone}` }));
      await expect(indicator).toHaveAttribute("data-tone", tone);
      await expect(indicator).toHaveClass(`bg-fill-${tone}`);
    }
  },
};

/** Os tons no modo escuro, para o axe conferir as cores escuras. */
export const TonesDarkMode: Story = {
  ...Tones,
  globals: { theme: "dark" },
  render: () => (
    <div className="flex w-96 flex-col gap-6 rounded-lg bg-canvas p-6">
      {progressTones.map((tone) => (
        <Progress key={tone} value={40} tone={tone} label={`Tone ${tone}`} />
      ))}
    </div>
  ),
};

/**
 * Por padrão, a trilha e o indicador não têm borda, e o indicador é uma pílula. O tema põe
 * as bordas e deixa o indicador reto com os tokens de componente (aqui num elemento em
 * volta): `--mz-progress-track-border-width`, `--mz-progress-indicator-border-width`,
 * `--mz-progress-border-color`, `--mz-progress-indicator-radius` e
 * `--mz-progress-track-color`.
 */
export const ThemedBorders: Story = {
  args: { value: 60, size: "xl", tone: "success", label: "Clippings used" },
  render: (args) => (
    <div
      className="w-80"
      style={
        {
          "--mz-progress-track-border-width": "3px",
          "--mz-progress-indicator-border-width": "3px",
          "--mz-progress-border-color": "var(--mz-color-fg-default)",
          "--mz-progress-indicator-radius": "0px",
        } as CSSProperties
      }
    >
      <Progress {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "Clippings used" });
    const track = getComputedStyle(trackOf(bar));
    const indicator = getComputedStyle(indicatorOf(bar));
    await expect(track.borderTopWidth).toBe("3px");
    await expect(track.height).toBe("20px");
    await expect(indicator.borderRightWidth).toBe("3px");
    await expect(indicator.borderLeftWidth).toBe("0px");
    await expect(indicator.borderTopLeftRadius).toBe("0px");
    await expect(indicator.borderRightColor).toBe(track.borderTopColor);
  },
};

/** Sem tema, os tokens padrão não desenham borda nenhuma, como antes de eles existirem. */
export const DefaultHasNoBorder: Story = {
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "Uploading files" });
    await expect(getComputedStyle(trackOf(bar)).borderTopWidth).toBe("0px");
    await expect(getComputedStyle(indicatorOf(bar)).borderRightWidth).toBe("0px");
    await expect(trackOf(bar).getBoundingClientRect().height).toBe(8);
  },
};

/** No mínimo, o indicador fica escondido, para a linha do fim não aparecer numa barra vazia. */
export const AtMinimum: Story = {
  args: { value: 0, label: "Nothing yet" },
  render: ThemedBorders.render,
  play: async ({ canvas }) => {
    const indicator = indicatorOf(canvas.getByRole("progressbar", { name: "Nothing yet" }));
    await expect(getComputedStyle(indicator).visibility).toBe("hidden");
  },
};

/** The bar width animates when the value changes, but not under reduced motion. */
export const ReducedMotion: Story = {
  args: { value: null, label: "Connecting" },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "Connecting" });
    const indicator = indicatorOf(bar);
    const reduced = reducedMotionDeclarations(indicator);
    await expect(reduced["animation"] ?? reduced["animation-name"]).toMatch(/none/);
    await expect(reduced["transition-property"]).toBe("none");
  },
};

/** Label, value and bar in dark mode, so axe checks the dark colors. */
export const DarkMode: Story = {
  args: { showValue: true },
  globals: { theme: "dark" },
  render: (args) => (
    <div className="w-80 rounded-lg bg-canvas p-6">
      <Progress {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await expect(canvas.getByRole("progressbar", { name: "Uploading files" })).toBeVisible();
  },
};

const progressRef = createRef<HTMLDivElement>();

/** Native props and `ref` reach the outer element, and the project's `className` wins on conflicts. */
export const NativePropsAndClassName: Story = {
  render: (args) => <Progress {...args} ref={progressRef} data-testid="progress" className="w-40" />,
  play: async ({ canvas }) => {
    const progress = canvas.getByTestId("progress");
    await expect(progressRef.current).toBe(progress);
    await expect(progress).toHaveClass("w-40");
    await expect(progress).not.toHaveClass("w-full");
  },
};

/* ------------------------------------------------------------------------------------ */
/* Stacked: several parts of the same total.                                             */
/* ------------------------------------------------------------------------------------ */

const cardLimit: ProgressSegment[] = [
  { value: 1200, tone: "danger", label: "Closed bill" },
  { value: 800, tone: "warning", label: "Open bill" },
  { value: 1000, tone: "info", label: "Future installments" },
];

const usd = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;

/** The track's segments, in order (the track is the first `aria-hidden` child of the group). */
function segmentsOf(group: HTMLElement) {
  const track = group.querySelector<HTMLElement>(".rounded-full")!;
  return { track, segments: Array.from(track.querySelectorAll<HTMLElement>("[data-tone]")) };
}

/**
 * `segments` splits the bar into parts of one total, such as a credit card limit. The
 * outer element is a group named by `label`, and a visually hidden list reads each part.
 */
export const Stacked: Story = {
  render: () => (
    <div className="w-80">
      <Progress label="Credit card limit" segments={cardLimit} max={5000} format={usd} locale="en-US" />
    </div>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Credit card limit" });
    // No progressbar: Base UI's single value does not model parts.
    await expect(canvas.queryByRole("progressbar")).toBeNull();
    const items = within(group).getAllByRole("listitem");
    await expect(items.map((item) => item.textContent)).toEqual([
      "Closed bill: $1,200 of $5,000",
      "Open bill: $800 of $5,000",
      "Future installments: $1,000 of $5,000",
    ]);
    // Widths are proportional to value / (max - min).
    const { track, segments } = segmentsOf(group);
    const trackWidth = track.getBoundingClientRect().width;
    const ratios = segments.map((segment) => segment.getBoundingClientRect().width / trackWidth);
    await expect(ratios[0]).toBeCloseTo(0.24, 2);
    await expect(ratios[1]).toBeCloseTo(0.16, 2);
    await expect(ratios[2]).toBeCloseTo(0.2, 2);
    // The bar is decorative: the list carries the values.
    await expect(track).toHaveAttribute("aria-hidden", "true");
  },
};

/** `showLegend` shows each part's color, label and value under the bar, and `showValue` the sum. */
export const StackedWithLegend: Story = {
  render: () => (
    <div className="w-96">
      <Progress
        label="Credit card limit"
        segments={cardLimit}
        max={5000}
        format={usd}
        locale="en-US"
        showValue
        showLegend
        getSegmentValueText={(formattedValue) => formattedValue}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Credit card limit" });
    await expect(canvas.getByText("$3,000")).toBeVisible();
    const items = within(group).getAllByRole("listitem");
    await expect(items).toHaveLength(3);
    await expect(items[0]).toBeVisible();
    await expect(items[0]).toHaveTextContent("Closed bill: $1,200");
    // `getSegmentValueText` replaced the default "… of $5,000".
    await expect(canvas.queryByText(/of \$5,000/)).toBeNull();
  },
};

/** Without `format`, each part is a percentage of the range. Parts past the end are cut off. */
export const StackedPercentAndOverflow: Story = {
  render: () => (
    <div className="w-80">
      <Progress
        label="Storage"
        locale="en-US"
        showLegend
        segments={[
          { value: 70, tone: "primary", label: "Photos" },
          { value: 50, tone: "neutral", label: "Other" },
        ]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Storage" });
    await expect(within(group).getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "Photos: 70%",
      "Other: 50%",
    ]);
    const { track, segments } = segmentsOf(group);
    const trackWidth = track.getBoundingClientRect().width;
    await expect(segments[0]!.getBoundingClientRect().width / trackWidth).toBeCloseTo(0.7, 2);
    // Only 30% of the track was left for the second part.
    await expect(segments[1]!.getBoundingClientRect().width / trackWidth).toBeCloseTo(0.3, 2);
  },
};

/** Both sizes, every tone. */
export const StackedSizes: Story = {
  render: () => (
    <div className="flex w-96 flex-col gap-6">
      {(["sm", "md"] as const).map((size) => (
        <Progress
          key={size}
          size={size}
          label={`Size ${size}`}
          locale="en-US"
          showLegend
          segments={progressTones.map((tone) => ({ value: 15, tone, label: tone }))}
        />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const { track } = segmentsOf(canvas.getByRole("group", { name: "Size sm" }));
    await expect(track.getBoundingClientRect().height).toBe(4);
    const md = segmentsOf(canvas.getByRole("group", { name: "Size md" }));
    await expect(md.track.getBoundingClientRect().height).toBe(8);
    await expect(md.segments).toHaveLength(progressTones.length);
  },
};

/** Stacked bar and legend in dark mode, so axe checks the dark colors. */
export const StackedDarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="w-96 rounded-lg bg-canvas p-6">
      <Progress label="Credit card limit" segments={cardLimit} max={5000} format={usd} locale="en-US" showLegend />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await expect(canvas.getByRole("group", { name: "Credit card limit" })).toBeVisible();
  },
};

/** Segment widths animate, but not under reduced motion. */
export const StackedReducedMotion: Story = {
  render: () => (
    <div className="w-80">
      <Progress label="Credit card limit" segments={cardLimit} max={5000} />
    </div>
  ),
  play: async ({ canvas }) => {
    const { segments } = segmentsOf(canvas.getByRole("group", { name: "Credit card limit" }));
    await expect(reducedMotionDeclarations(segments[0]!)["transition-property"]).toBe("none");
  },
};

const stackedRef = createRef<HTMLDivElement>();

/** Native props, `ref` and `className` reach the outer element in stacked mode too. */
export const StackedNativeProps: Story = {
  render: () => (
    <Progress
      ref={stackedRef}
      aria-label="Budget"
      data-testid="stacked"
      className="w-40"
      segments={[{ value: 30, tone: "success", label: "Spent" }]}
    />
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Budget" });
    await expect(stackedRef.current).toBe(group);
    await expect(group).toHaveAttribute("data-testid", "stacked");
    await expect(group).toHaveClass("w-40");
  },
};

/**
 * A theme set in a class of an area that changes semantic tokens (the muted background, the strong
 * border, the full radius) and the declared border widths. The track color, the border color and the
 * indicator radius are optional and fall back to the semantic tokens on the bar itself, so it follows
 * the area.
 */
export const AreaTheme: Story = {
  args: { value: 60, size: "xl", tone: "success", label: "Clippings used" },
  render: (args) => (
    <>
      <style>{`.progress-area-theme {
  --mz-color-bg-muted: var(--mz-color-bg-surface);
  --mz-color-border-strong: var(--mz-color-fg-default);
  --mz-radius-full: 0px;
  --mz-progress-track-border-width: 3px;
  --mz-progress-indicator-border-width: 3px;
}`}</style>
      <div className="progress-area-theme w-80">
        <Progress {...args} />
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "Clippings used" });
    const trackElement = trackOf(bar);
    const track = getComputedStyle(trackElement);
    const indicator = getComputedStyle(indicatorOf(bar));
    const probe = document.createElement("span");
    probe.style.color = "var(--mz-color-bg-surface)";
    trackElement.append(probe);
    const surface = getComputedStyle(probe).color;
    probe.style.color = "var(--mz-color-fg-default)";
    const fg = getComputedStyle(probe).color;
    probe.remove();
    await expect(track.backgroundColor).toBe(surface);
    await expect(track.borderTopColor).toBe(fg);
    await expect(indicator.borderRightColor).toBe(fg);
    await expect(indicator.borderTopRightRadius).toBe("0px");
  },
};
