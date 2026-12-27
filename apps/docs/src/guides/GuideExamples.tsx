// Live examples for the Theme and Dark mode guides. They render the real components,
// so what the guides describe is what actually happens.
import { Button, Card, Field, Input } from "@matzarpellon/ui";
import type { ReactNode } from "react";
import "./brand-bold.css";
import "./brand-violet.css";

type ThemeAttribute = "light" | "dark" | "system";

interface ModeAreaProps {
  mode: ThemeAttribute;
  label: string;
  className?: string;
  children: ReactNode;
}

/** An area with its own `data-theme`: everything inside follows that mode. */
export function ModeArea({ mode, label, className = "", children }: ModeAreaProps) {
  return (
    <div
      data-theme={mode}
      className={`sb-unstyled flex flex-col gap-3 rounded-lg border border-border bg-canvas p-4 font-sans text-fg ${className}`}
    >
      <p className="text-sm font-semibold">
        <code className="font-mono text-xs">data-theme=&quot;{mode}&quot;</code> · {label}
      </p>
      {children}
    </div>
  );
}

function Actions() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button>Salvar</Button>
      <Button variant="secondary">Cancelar</Button>
    </div>
  );
}

/** The three values of `data-theme`, side by side. */
export function ColorModeExample() {
  return (
    <div className="my-6 grid gap-4 sm:grid-cols-3">
      <ModeArea mode="light" label="sempre claro">
        <Actions />
      </ModeArea>
      <ModeArea mode="dark" label="sempre escuro">
        <Actions />
      </ModeArea>
      <ModeArea mode="system" label="segue o sistema">
        <Actions />
      </ModeArea>
    </div>
  );
}

/** Modes nest: the closest `data-theme` wins. */
export function NestedModeExample() {
  return (
    <div className="my-6">
      <ModeArea mode="dark" label="área escura">
        <p className="text-sm text-fg-muted">Uma barra lateral escura, por exemplo.</p>
        <ModeArea mode="light" label="cartão claro dentro da área escura">
          <Actions />
        </ModeArea>
      </ModeArea>
    </div>
  );
}

function BrandSample({ brand }: { brand: boolean }) {
  return (
    <div className={`flex flex-col gap-3 ${brand ? "brand-violet" : ""}`}>
      <p className="text-sm text-fg-muted">{brand ? "Com .brand-violet" : "Tema padrão"}</p>
      <Actions />
      <p className="rounded-md bg-primary-subtle px-3 py-2 text-sm text-primary-text">
        Texto na cor primária sobre o fundo sutil.
      </p>
    </div>
  );
}

/** The `.brand-violet` theme next to the default one, in both modes. */
export function BrandExample() {
  return (
    <div className="my-6 grid gap-4 sm:grid-cols-2">
      {(["light", "dark"] as const).map((mode) => (
        <ModeArea key={mode} mode={mode} label={mode === "light" ? "modo claro" : "modo escuro"}>
          <BrandSample brand={false} />
          <BrandSample brand />
        </ModeArea>
      ))}
    </div>
  );
}

function ShapeSample({ brand }: { brand: boolean }) {
  return (
    <div className={`flex flex-col gap-3 ${brand ? "brand-bold" : ""}`} data-testid={brand ? "bold" : "default"}>
      <p className="text-sm text-fg-muted">{brand ? "Com .brand-bold" : "Tema padrão"}</p>
      <Card.Root padding="sm">
        <Card.Header>
          <Card.Title>Novo produto</Card.Title>
        </Card.Header>
        <Card.Body className="flex flex-col gap-3">
          <Field.Root>
            <Field.Label>Nome</Field.Label>
            <Input placeholder="Caneca" />
          </Field.Root>
        </Card.Body>
        <Card.Footer>
          <Button variant="secondary">Cancelar</Button>
          <Button>Salvar</Button>
        </Card.Footer>
      </Card.Root>
    </div>
  );
}

/** The `.brand-bold` shape theme next to the default one. */
export function ShapeExample() {
  return (
    <div className="my-6 grid gap-4 sm:grid-cols-2">
      <ModeArea mode="light" label="formas do tema">
        <ShapeSample brand={false} />
        <ShapeSample brand />
      </ModeArea>
    </div>
  );
}

/** The snippet from the Installation guide, rendered. */
export function InstallExample() {
  return (
    <div className="sb-unstyled my-6 flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 font-sans text-fg">
      <Field.Root>
        <Field.Label>E-mail</Field.Label>
        <Input type="email" placeholder="voce@exemplo.com" />
      </Field.Root>
      <div>
        <Button>Salvar</Button>
      </div>
    </div>
  );
}
