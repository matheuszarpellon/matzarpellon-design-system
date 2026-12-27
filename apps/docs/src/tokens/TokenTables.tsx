// Token tables for the docs pages. Every name and value comes from the compiled tokens
// (see tokens.ts); previews paint with `var(--mz-…)`, so they follow the Theme toolbar.
import type { ReactNode } from "react";
import { colorGroups, shortName, type Token, tokensWithPrefix, utilitiesOf } from "./tokens";

interface Column {
  label: string;
  /** Visually hidden header, for columns that only hold a preview. */
  hidden?: boolean;
}

interface TokenTableProps {
  caption: string;
  columns: Column[];
  rows: { key: string; cells: ReactNode[] }[];
}

/** `sb-unstyled` keeps the Storybook docs styles out, so the table only uses MatZarpellon tokens. */
export function TokenTable({ caption, columns, rows }: TokenTableProps) {
  return (
    <div className="sb-unstyled my-6 rounded-lg border border-border bg-surface p-4 font-sans text-fg">
      <table className="w-full border-collapse text-left text-sm">
        <caption className="pb-3 text-left text-base font-semibold">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.label}
                scope="col"
                className="border-b border-border-strong py-2 pr-4 font-semibold last:pr-0"
              >
                {column.hidden ? <span className="sr-only">{column.label}</span> : column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              {row.cells.map((cell, index) => (
                <td key={index} className="border-b border-border py-2 pr-4 align-middle last:pr-0">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Code({ children }: { children: ReactNode }) {
  return <code className="font-mono text-xs break-all">{children}</code>;
}

function VariableName({ token }: { token: Token }) {
  return <Code>--{token.name}</Code>;
}

function Utilities({ token }: { token: Token }) {
  const utilities = utilitiesOf(token);
  if (utilities.length === 0) return <span className="text-fg-muted">—</span>;
  return (
    <span className="flex flex-wrap gap-x-2 gap-y-1">
      {utilities.map((utility) => (
        <Code key={utility}>{utility}</Code>
      ))}
    </span>
  );
}

/** One value when both modes agree, otherwise the light and the dark value. */
function Value({ token }: { token: Token }) {
  if (token.light === token.dark) return <Code>{token.light}</Code>;
  return (
    <Code>
      {token.light} (claro) / {token.dark} (escuro)
    </Code>
  );
}

const columns = {
  variable: { label: "Variável" },
  utility: { label: "Utility do Tailwind" },
  value: { label: "Valor" },
  preview: { label: "Exemplo" },
};

const roleLabels: Record<string, string> = {
  bg: "Fundos",
  fg: "Texto",
  border: "Bordas",
  primary: "Primária",
  danger: "Perigo",
  success: "Sucesso",
  warning: "Aviso",
  info: "Informação",
  accent: "Destaque 1",
  "accent-2": "Destaque 2",
  "accent-3": "Destaque 3",
  fill: "Preenchimentos gráficos",
};

/** Semantic colors by role. The swatch follows the active mode; both values are listed. */
export function ColorTokens() {
  return colorGroups().map(({ role, tokens }) => (
    <TokenTable
      key={role}
      caption={`${roleLabels[role] ?? role} (${role})`}
      columns={[
        columns.variable,
        columns.utility,
        { label: "Amostra no modo atual", hidden: true },
        { label: "Claro" },
        { label: "Escuro" },
      ]}
      rows={tokens.map((token) => ({
        key: token.name,
        cells: [
          <VariableName token={token} />,
          <Utilities token={token} />,
          <span
            aria-hidden="true"
            className="block h-8 w-16 rounded-md border border-border"
            style={{ background: token.cssVar }}
          />,
          <Code>{token.light}</Code>,
          <Code>{token.dark}</Code>,
        ],
      }))}
    />
  ));
}

const sample = "Ágil raposa marrom";

export function FontFamilyTokens() {
  return (
    <TokenTable
      caption="Famílias"
      columns={[columns.variable, columns.utility, columns.value, columns.preview]}
      rows={tokensWithPrefix("font-family").map((token) => ({
        key: token.name,
        cells: [
          <VariableName token={token} />,
          <Utilities token={token} />,
          <Value token={token} />,
          <span className="text-base" style={{ fontFamily: token.cssVar }}>
            {sample}
          </span>,
        ],
      }))}
    />
  );
}

export function FontWeightTokens() {
  return (
    <TokenTable
      caption="Pesos"
      columns={[columns.variable, columns.utility, columns.value, columns.preview]}
      rows={tokensWithPrefix("font-weight").map((token) => ({
        key: token.name,
        cells: [
          <VariableName token={token} />,
          <Utilities token={token} />,
          <Value token={token} />,
          <span className="text-base" style={{ fontWeight: token.cssVar }}>
            {sample}
          </span>,
        ],
      }))}
    />
  );
}

/** Line heights are unitless ratios (`1.4285714285714286`): shown rounded for reading. */
function formatRatio(value: string) {
  const ratio = Number(value);
  return Number.isFinite(ratio) ? String(Number(ratio.toFixed(3))) : value;
}

/** Each font size comes with its line height: `text-sm` sets both. */
export function FontSizeTokens() {
  const lineHeights = new Map(
    tokensWithPrefix("font-line-height").map((token) => [shortName(token, "font-line-height"), token]),
  );
  return (
    <TokenTable
      caption="Tamanhos e alturas de linha"
      columns={[
        columns.variable,
        { label: "Altura de linha" },
        columns.utility,
        { label: "Valores" },
        columns.preview,
      ]}
      rows={tokensWithPrefix("font-size").map((token) => {
        const lineHeight = lineHeights.get(shortName(token, "font-size"));
        return {
          key: token.name,
          cells: [
            <VariableName token={token} />,
            lineHeight ? <VariableName token={lineHeight} /> : "—",
            <Utilities token={token} />,
            <Code>
              {token.light}
              {lineHeight ? ` / ${formatRatio(lineHeight.light)}` : ""}
            </Code>,
            <span style={{ fontSize: token.cssVar, lineHeight: lineHeight?.cssVar }}>{sample}</span>,
          ],
        };
      })}
    />
  );
}

/** Multipliers shown as examples of the 4px grid (`p-4` = 4 × base). */
const spacingSteps = [0.5, 1, 2, 3, 4, 6, 8, 12, 16];

export function SpacingTokens() {
  const [base] = tokensWithPrefix("spacing");
  if (!base) return null;
  const unit = /^([\d.]+)(\D+)$/.exec(base.light);
  return (
    <>
      <TokenTable
        caption="Unidade base"
        columns={[columns.variable, columns.utility, columns.value]}
        rows={[
          {
            key: base.name,
            cells: [<VariableName token={base} />, <Utilities token={base} />, <Value token={base} />],
          },
        ]}
      />
      <TokenTable
        caption="Exemplos da escala (múltiplos da base)"
        columns={[{ label: "Utility" }, { label: "Cálculo" }, columns.value, { label: "Tamanho", hidden: true }]}
        rows={spacingSteps.map((step) => ({
          key: String(step),
          cells: [
            <Code>p-{step}</Code>,
            <Code>
              {step} × --{base.name}
            </Code>,
            <Code>{unit ? `${Number(unit[1]) * step}${unit[2]}` : `calc(${base.light} * ${step})`}</Code>,
            <span
              aria-hidden="true"
              className="block h-4 rounded-sm bg-primary"
              style={{ width: `calc(${base.cssVar} * ${step})` }}
            />,
          ],
        }))}
      />
    </>
  );
}

export function RadiusTokens() {
  return (
    <TokenTable
      caption="Raios"
      columns={[columns.variable, columns.utility, columns.value, { label: "Exemplo", hidden: true }]}
      rows={tokensWithPrefix("radius").map((token) => ({
        key: token.name,
        cells: [
          <VariableName token={token} />,
          <Utilities token={token} />,
          <Value token={token} />,
          <span
            aria-hidden="true"
            className="block size-12 border border-border-strong bg-muted"
            style={{ borderRadius: token.cssVar }}
          />,
        ],
      }))}
    />
  );
}

/** Border widths: each row shows a box outlined with that width. */
export function BorderWidthTokens() {
  return (
    <TokenTable
      caption="Espessuras de borda"
      columns={[columns.variable, columns.utility, columns.value, { label: "Exemplo", hidden: true }]}
      rows={tokensWithPrefix("border-width").map((token) => ({
        key: token.name,
        cells: [
          <VariableName token={token} />,
          <Utilities token={token} />,
          <Value token={token} />,
          <span
            aria-hidden="true"
            className="block h-8 w-16 rounded-md border-solid border-border-strong bg-surface"
            style={{ borderWidth: token.cssVar }}
          />,
        ],
      }))}
    />
  );
}

/** Width and offset of the keyboard focus ring. */
export function FocusRingTokens() {
  return (
    <TokenTable
      caption="Anel de foco"
      columns={[columns.variable, columns.utility, columns.value]}
      rows={tokensWithPrefix("focus-ring").map((token) => ({
        key: token.name,
        cells: [<VariableName token={token} />, <Utilities token={token} />, <Value token={token} />],
      }))}
    />
  );
}

export function ShadowTokens() {
  return (
    <TokenTable
      caption="Sombras"
      columns={[columns.variable, columns.utility, columns.value, { label: "Exemplo", hidden: true }]}
      rows={tokensWithPrefix("shadow").map((token) => ({
        key: token.name,
        cells: [
          <VariableName token={token} />,
          <Utilities token={token} />,
          <Value token={token} />,
          <span
            aria-hidden="true"
            className="m-2 block size-14 rounded-md bg-surface-raised"
            style={{ boxShadow: token.cssVar }}
          />,
        ],
      }))}
    />
  );
}

export function DurationTokens() {
  return (
    <TokenTable
      caption="Durações"
      columns={[columns.variable, columns.utility, columns.value]}
      rows={tokensWithPrefix("motion-duration").map((token) => ({
        key: token.name,
        cells: [<VariableName token={token} />, <Utilities token={token} />, <Value token={token} />],
      }))}
    />
  );
}

/** Draws a `cubic-bezier(x1, y1, x2, y2)` value as a curve. */
function EasingCurve({ value }: { value: string }) {
  const points = value.match(/-?[\d.]+/g)?.map(Number);
  if (points?.length !== 4) return null;
  const [x1, y1, x2, y2] = points as [number, number, number, number];
  return (
    <svg aria-hidden="true" viewBox="0 0 1 1" className="size-12 overflow-visible text-primary">
      <rect width="1" height="1" fill="none" className="stroke-border" strokeWidth="0.02" />
      <path
        d={`M0,1 C${x1},${1 - y1} ${x2},${1 - y2} 1,0`}
        fill="none"
        stroke="currentColor"
        strokeWidth="0.06"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function EasingTokens() {
  return (
    <TokenTable
      caption="Curvas de easing"
      columns={[columns.variable, columns.utility, columns.value, { label: "Curva", hidden: true }]}
      rows={tokensWithPrefix("motion-easing").map((token) => ({
        key: token.name,
        cells: [
          <VariableName token={token} />,
          <Utilities token={token} />,
          <Value token={token} />,
          <EasingCurve value={token.light} />,
        ],
      }))}
    />
  );
}

export function ZIndexTokens() {
  return (
    <TokenTable
      caption="Camadas"
      columns={[columns.variable, columns.utility, columns.value]}
      rows={tokensWithPrefix("z-index").map((token) => ({
        key: token.name,
        cells: [<VariableName token={token} />, <Utilities token={token} />, <Value token={token} />],
      }))}
    />
  );
}
