"use client";

import { Input as BaseInput } from "@base-ui/react/input";
import { X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
  type Ref,
} from "react";
import { tv } from "tailwind-variants";
import { buttonVariants, type ButtonProps } from "../button/Button";
import { useFieldContext } from "../field/FieldContext";
import { IconButton } from "../icon-button/IconButton";

const fileInputVariants = tv({
  slots: {
    root: "inline-flex max-w-full items-center gap-3",
    // The trigger wraps the real input, so hover reaches it and focus shows its ring.
    trigger: [
      "overflow-hidden",
      "has-focus-visible:outline-(length:--mz-focus-ring-width) has-focus-visible:outline-solid has-focus-visible:outline-offset-(--mz-focus-ring-offset) has-focus-visible:outline-border-focus",
      "data-invalid:border-border-danger data-invalid:ring-1 data-invalid:ring-border-danger",
    ],
    // The real <input type="file"> covers the whole trigger, invisible: every press on
    // the trigger (mouse, touch, screen reader touch exploration) lands on it.
    input: [
      "absolute inset-0 size-full cursor-pointer opacity-0 outline-none",
      "file:cursor-pointer disabled:cursor-not-allowed disabled:file:cursor-not-allowed",
    ],
    fileName: "min-w-0 truncate text-fg-muted data-filled:text-fg",
    // The file name and the clear button. Part of the root's row with the Button trigger;
    // a row of its own under the dropzone.
    status: "contents",
    // Only in the dropzone: the icon above the text and the hint under it.
    dropzoneContent: "flex flex-col items-center gap-1.5",
    dropzoneIcon: "inline-flex shrink-0 items-center [&_svg]:size-(--mz-file-input-dropzone-icon-size)",
    hint: "text-sm font-normal text-fg-muted",
  },
  variants: {
    dropzone: {
      true: {
        root: "flex w-full flex-col items-stretch gap-2",
        // Component tokens: radius, border, background, shadow, height, text and icon size.
        // `variant="dropzone"` is new, so the defaults only have to fit the system.
        trigger: [
          "relative flex w-full flex-col items-center justify-center p-4 text-center text-fg select-none",
          "min-h-(--mz-file-input-dropzone-min-height) rounded-[var(--mz-file-input-dropzone-radius,var(--mz-radius-lg))]",
          "border-[length:var(--mz-file-input-dropzone-border-width,var(--mz-border-width-control))] border-dashed border-[color:var(--mz-file-input-dropzone-border-color,var(--mz-color-border-strong))]",
          "bg-[color:var(--mz-file-input-dropzone-bg,var(--mz-color-bg-surface))] shadow-(--mz-file-input-dropzone-shadow)",
          "text-[length:var(--mz-file-input-dropzone-font-size,var(--mz-font-size-base))] font-[number:var(--mz-file-input-dropzone-font-weight,var(--mz-font-weight-medium))]",
          "transition-colors data-disabled:cursor-not-allowed data-disabled:opacity-50",
          // While files are dragged over it, the border turns solid in the focus color.
          "data-dragging:border-solid data-dragging:border-border-focus",
          "[&_svg]:pointer-events-none [&_svg]:shrink-0",
        ],
        status: "flex min-w-0 items-center gap-2",
        fileName: "text-sm",
      },
    },
    size: {
      sm: { fileName: "text-sm" },
      md: { fileName: "text-sm" },
      touch: { fileName: "text-sm" },
      lg: { fileName: "text-base" },
      xl: { fileName: "text-base" },
    },
    hideFileName: {
      true: { fileName: "sr-only" },
    },
  },
  defaultVariants: {
    size: "md",
  },
  compoundVariants: [
    // The dropzone has one text size, whatever `size` says.
    { dropzone: true, size: ["lg", "xl"], class: { fileName: "text-sm" } },
  ],
});

/** The change event Base UI passes to `onChange` (a React change event with extras). */
type InputChangeEvent = Parameters<NonNullable<BaseInput.Props["onChange"]>>[0];

/** The clear button is a notch smaller than the trigger, so it reads as secondary. */
const clearButtonSize = { sm: "sm", md: "sm", touch: "sm", lg: "md", xl: "md" } as const;

function defaultFormatFiles(files: File[]): ReactNode {
  return files.length === 1 ? files[0]!.name : `${files.length} files`;
}

export interface FileInputProps
  extends Omit<
    BaseInput.Props,
    "className" | "render" | "type" | "value" | "defaultValue" | "onValueChange" | "size" | "children" | "ref"
  > {
  /**
   * Visual style of the trigger: one of the Button variants, or `dropzone`, a full-width
   * block with a dashed border and its content in a column, where files can also be
   * dropped. The dropzone is styled by the `--mz-file-input-dropzone-*` tokens.
   * @default "secondary"
   */
  variant?: ButtonProps["variant"] | "dropzone";
  /**
   * Height, padding, text and icon size of the trigger, the same as Button. The dropzone
   * ignores it: its size comes from the `--mz-file-input-dropzone-*` tokens.
   * @default "md"
   */
  size?: ButtonProps["size"];
  /**
   * Text of the trigger. Pass it already localized.
   * @default "Choose file" ("Choose files" with `multiple`); in the dropzone, "Choose a
   * file or drop it here" ("Choose files or drop them here" with `multiple`)
   */
  children?: ReactNode;
  /**
   * Icon shown before the trigger text (above it in the dropzone). Any icon component
   * works; it is sized to match `size` (the dropzone icon token in the dropzone) and
   * hidden from screen readers.
   */
  startIcon?: ReactNode;
  /**
   * Only in the dropzone: a smaller line under the text, for example the accepted
   * formats (".xlsx or .csv"). It is also read as part of the input's description.
   */
  hint?: ReactNode;
  /**
   * Hides the chosen file name (or the "no file" text) visually. It stays available to
   * screen readers, as the input's description.
   * @default false
   */
  hideFileName?: boolean;
  /**
   * Text shown while no file is chosen.
   * @default "No file chosen" ("No files chosen" with `multiple`)
   */
  noFileLabel?: ReactNode;
  /**
   * Turns the chosen files into the text shown next to the trigger. Override it to
   * localize the count or to list every name.
   * @default the file name, or "N files" when there are several
   */
  formatFiles?: (files: File[]) => ReactNode;
  /**
   * Called with the chosen files every time the selection changes, including with an
   * empty array when it is cleared. The native `onChange` is also called, with the event.
   */
  onFilesChange?: (files: File[], event: ChangeEvent<HTMLInputElement>) => void;
  /**
   * Shows a button that clears the selection once a file is chosen.
   * @default false
   */
  clearable?: boolean;
  /**
   * Accessible name of the clear button. Pass it already localized.
   * @default "Clear selection"
   */
  clearLabel?: string;
  /**
   * Whether a file must be chosen before the form is submitted.
   * Defaults to `required` on the surrounding `Field.Root`.
   */
  required?: boolean;
  /** Ref to the native `<input type="file">`. */
  ref?: Ref<HTMLInputElement>;
  /** Extra classes for the outer wrapper, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

/**
 * Lets the user choose one or more files, with a trigger that looks like a Button and
 * the name of the chosen file next to it, or with a dropzone (`variant="dropzone"`).
 *
 * The native `<input type="file">` stays in the page, invisible, stretched over the
 * trigger: it gets the focus, opens the system picker on click, Enter and Space, and
 * submits the files with a native `form` through `name`. Inside a `Field.Root` it is
 * labelled, described and validated automatically. Outside one, its name is the trigger
 * text unless you pass `aria-label`, `aria-labelledby` or an `id` for a `<label>`.
 *
 * In the dropzone the same input covers the whole block, so files dropped on it reach
 * the input as if chosen in the picker (with the same `change` event). While files are
 * dragged over it, the block shows a solid border in the focus color.
 *
 * `ref` and native props (`accept`, `multiple`, `name`, `onChange`…) go to the `<input>`;
 * `className` goes to the outer wrapper. To clear the selection from code, call
 * `reset()` on its form, or remount the component with a new `key`.
 */
export function FileInput({
  variant = "secondary",
  size = "md",
  children,
  startIcon,
  hint,
  hideFileName = false,
  noFileLabel,
  formatFiles = defaultFormatFiles,
  onFilesChange,
  onChange,
  clearable = false,
  clearLabel = "Clear selection",
  required,
  multiple,
  className,
  ref,
  onDragEnter,
  onDragLeave,
  onDragEnd,
  onDrop,
  "aria-describedby": ariaDescribedBy,
  ...props
}: FileInputProps) {
  const field = useFieldContext();
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const triggerTextId = useId();
  const fileNameId = useId();
  const hintId = useId();
  const isDropzone = variant === "dropzone";

  const setInputRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      assignRef(ref, node);
    },
    [ref],
  );

  // A native form reset empties the input without a change event: read it back afterwards.
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const handleReset = () => {
      setTimeout(() => setFiles(Array.from(inputRef.current?.files ?? [])));
    };
    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, []);

  const handleChange = (event: InputChangeEvent) => {
    const next = Array.from(event.currentTarget.files ?? []);
    setFiles(next);
    onChange?.(event);
    onFilesChange?.(next, event);
  };

  const clear = () => {
    const input = inputRef.current;
    if (!input) return;
    input.value = "";
    // The same events the system picker fires, so React's onChange, the Field
    // validation and any listener of the host project all see the cleared value.
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    // The clear button disappears: keep the focus on the input instead of losing it.
    input.focus();
  };

  const labelledByTrigger =
    !field.inField && props.id === undefined && props["aria-label"] === undefined && props["aria-labelledby"] === undefined;

  const styles = fileInputVariants({ size, hideFileName, dropzone: isDropzone });
  const buttonStyles = buttonVariants({ variant: isDropzone ? undefined : variant, size });
  const hasFiles = files.length > 0;
  const showHint = isDropzone && hint != null;
  // The file name first, then the hint, then the consumer's ids; Field adds its
  // description and error.
  const describedBy = [fileNameId, showHint ? hintId : undefined, ariaDescribedBy].filter(Boolean).join(" ");
  const defaultText = isDropzone
    ? multiple
      ? "Choose files or drop them here"
      : "Choose a file or drop it here"
    : multiple
      ? "Choose files"
      : "Choose file";

  return (
    <BaseInput
      type="file"
      multiple={multiple}
      required={required ?? field.required}
      className={styles.input()}
      aria-labelledby={labelledByTrigger ? triggerTextId : undefined}
      {...props}
      aria-describedby={describedBy}
      ref={setInputRef}
      onChange={handleChange}
      onDragEnter={(event) => {
        onDragEnter?.(event);
        if (!event.currentTarget.disabled) setDragging(true);
      }}
      onDragLeave={(event) => {
        onDragLeave?.(event);
        setDragging(false);
      }}
      onDragEnd={(event) => {
        onDragEnd?.(event);
        setDragging(false);
      }}
      onDrop={(event) => {
        onDrop?.(event);
        setDragging(false);
      }}
      render={(inputProps, state) => (
        <div className={styles.root({ className })}>
          <span
            className={isDropzone ? styles.trigger() : buttonStyles.root({ className: styles.trigger() })}
            data-disabled={state.disabled ? "" : undefined}
            data-invalid={state.valid === false ? "" : undefined}
            data-dragging={dragging && !state.disabled ? "" : undefined}
          >
            {/* Hidden from screen readers: the input itself carries the name, and the hint
                is part of its description. `aria-disabled` marks the dimmed text as
                inactive for contrast checkers, as a disabled button. */}
            <span
              className={isDropzone ? styles.dropzoneContent() : buttonStyles.content()}
              aria-hidden="true"
              aria-disabled={state.disabled || undefined}
            >
              {startIcon != null && (
                <span className={isDropzone ? styles.dropzoneIcon() : buttonStyles.icon()}>{startIcon}</span>
              )}
              <span id={triggerTextId}>{children ?? defaultText}</span>
              {showHint && (
                <span id={hintId} className={styles.hint()}>
                  {hint}
                </span>
              )}
            </span>
            <input {...inputProps} />
          </span>
          <span className={styles.status()}>
            <span
              id={fileNameId}
              className={styles.fileName()}
              data-filled={hasFiles ? "" : undefined}
              aria-live="polite"
            >
              {hasFiles ? formatFiles(files) : (noFileLabel ?? (multiple ? "No files chosen" : "No file chosen"))}
            </span>
            {clearable && hasFiles && !state.disabled && (
              <IconButton
                type="button"
                variant="ghost"
                size={clearButtonSize[size]}
                label={clearLabel}
                icon={<X />}
                onClick={clear}
              />
            )}
          </span>
        </div>
      )}
    />
  );
}
