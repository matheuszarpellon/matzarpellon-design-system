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
  },
  variants: {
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
   * Visual style of the trigger, the same as Button.
   * @default "secondary"
   */
  variant?: ButtonProps["variant"];
  /**
   * Height, padding, text and icon size of the trigger, the same as Button.
   * @default "md"
   */
  size?: ButtonProps["size"];
  /**
   * Text of the trigger. Pass it already localized.
   * @default "Choose file" ("Choose files" with `multiple`)
   */
  children?: ReactNode;
  /**
   * Icon shown before the trigger text. Any icon component works; it is sized to match
   * `size` and hidden from screen readers.
   */
  startIcon?: ReactNode;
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
 * the name of the chosen file next to it.
 *
 * The native `<input type="file">` stays in the page, invisible, stretched over the
 * trigger: it gets the focus, opens the system picker on click, Enter and Space, and
 * submits the files with a native `form` through `name`. Inside a `Field.Root` it is
 * labelled, described and validated automatically. Outside one, its name is the trigger
 * text unless you pass `aria-label`, `aria-labelledby` or an `id` for a `<label>`.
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
  "aria-describedby": ariaDescribedBy,
  ...props
}: FileInputProps) {
  const field = useFieldContext();
  const [files, setFiles] = useState<File[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const triggerTextId = useId();
  const fileNameId = useId();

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

  const styles = fileInputVariants({ size, hideFileName });
  const buttonStyles = buttonVariants({ variant, size });
  const hasFiles = files.length > 0;

  return (
    <BaseInput
      type="file"
      multiple={multiple}
      required={required ?? field.required}
      className={styles.input()}
      aria-labelledby={labelledByTrigger ? triggerTextId : undefined}
      {...props}
      // The file name first, then the consumer's ids; Field adds its description and error.
      aria-describedby={ariaDescribedBy ? `${fileNameId} ${ariaDescribedBy}` : fileNameId}
      ref={setInputRef}
      onChange={handleChange}
      render={(inputProps, state) => (
        <div className={styles.root({ className })}>
          <span
            className={buttonStyles.root({ className: styles.trigger() })}
            data-disabled={state.disabled ? "" : undefined}
            data-invalid={state.valid === false ? "" : undefined}
          >
            {/* Hidden from screen readers: the input itself carries the name. `aria-disabled`
                marks the dimmed text as inactive for contrast checkers, as a disabled button. */}
            <span
              className={buttonStyles.content()}
              aria-hidden="true"
              aria-disabled={state.disabled || undefined}
            >
              {startIcon != null && <span className={buttonStyles.icon()}>{startIcon}</span>}
              <span id={triggerTextId}>{children ?? (multiple ? "Choose files" : "Choose file")}</span>
            </span>
            <input {...inputProps} />
          </span>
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
        </div>
      )}
    />
  );
}
