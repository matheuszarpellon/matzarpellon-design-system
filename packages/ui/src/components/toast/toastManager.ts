import { Toast as BaseToast } from "@base-ui/react/toast";
import type { ReactNode } from "react";
import { alertToneRoles, type AlertTone } from "../alert/alertTones";

/** The button a toast can offer, such as "Undo". Rendered as a small secondary `Button`. */
export interface ToastActionOptions {
  /** Visible text of the button, already localized. */
  label: ReactNode;
  /** Called when the button is activated. The toast closes right after. */
  onClick: () => void;
}

/** What to show in a toast. Passed to `toast.add()`. */
export interface ToastOptions {
  /**
   * Identifies the toast. Adding a toast with the id of one that is still shown updates
   * it in place and restarts its timer. Generated when omitted.
   */
  id?: string;
  /**
   * What the message means for the user, as in Alert. Sets the colors, the default icon
   * and how urgently screen readers announce it: politely for `info` and `success`,
   * assertively for `warning` and `danger`.
   * @default "info"
   */
  tone?: AlertTone;
  /** A short summary of the message. Labels the toast for screen readers. */
  title: ReactNode;
  /** The body of the message. Optional. */
  description?: ReactNode;
  /**
   * Icon shown before the content. Defaults to the tone's icon; any icon component
   * works. Pass `null` to show no icon. It is hidden from screen readers.
   */
  icon?: ReactNode;
  /** A button the user can press about the message, such as "Undo". Optional. */
  action?: ToastActionOptions;
  /**
   * How long the toast stays, in milliseconds, before closing on its own. The timer
   * pauses while the pointer is over the toasts or the keyboard focus is in them.
   * `0` keeps the toast until the user closes it. Defaults to the `Toaster` `timeout`.
   * @default 5000
   */
  timeout?: number;
  /**
   * How urgently screen readers announce the toast: `low` waits for a pause (polite),
   * `high` interrupts (assertive). Defaults to the tone's urgency; override it only
   * when the tone does not reflect it.
   */
  priority?: "low" | "high";
  /** Called when the toast starts closing, for any reason. */
  onClose?: () => void;
}

/** The changes to a shown toast. Passed to `toast.update()`; omitted fields stay as they are. */
export type ToastUpdateOptions = Partial<Omit<ToastOptions, "id">>;

/**
 * Shows, updates and closes toasts from anywhere in the code, including outside React
 * components (event handlers, data-fetching callbacks, plain modules). A `Toaster`
 * connected to the manager renders them.
 */
export interface ToastManager {
  /** Shows a toast and returns its id. */
  add: (options: ToastOptions) => string;
  /** Changes a shown toast, for example to turn "Saving…" into "Saved". */
  update: (id: string, options: ToastUpdateOptions) => void;
  /** Closes the toast with this id, or every toast when called without one. */
  dismiss: (id?: string) => void;
}

/** What the Toaster needs from each toast besides the Base UI fields. Internal. */
export interface ToastData {
  tone: AlertTone;
  icon: ReactNode | undefined;
}

type BaseToastManager = ReturnType<typeof BaseToast.createToastManager<ToastData>>;

const baseManagers = new WeakMap<ToastManager, BaseToastManager>();

/** The Base UI manager behind a `ToastManager`, for the `Toaster`. Internal. */
export function baseToastManager(manager: ToastManager): BaseToastManager {
  const base = baseManagers.get(manager);
  if (base == null) {
    throw new Error("Toaster: `manager` must come from createToastManager().");
  }
  return base;
}

function priorityOf(tone: AlertTone) {
  return alertToneRoles[tone] === "alert" ? "high" : "low";
}

/** Copies the fields that are set, so `update` leaves the others untouched. */
function definedFields<T extends object>(fields: T): Partial<T> {
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined)) as Partial<T>;
}

let lastId = 0;

/**
 * Creates a toast manager. Most apps use the default `toast` manager; create another
 * one for a separate `Toaster` (for example in tests, or in an embedded widget).
 *
 * ```ts
 * export const adminToast = createToastManager();
 * // <Toaster manager={adminToast} />
 * ```
 */
export function createToastManager(): ToastManager {
  const base = BaseToast.createToastManager<ToastData>();

  function actionProps(id: string, action: ToastActionOptions) {
    return {
      children: action.label,
      onClick: () => {
        action.onClick();
        base.close(id);
      },
    };
  }

  const manager: ToastManager = {
    add({ id = `mz-toast-${++lastId}`, tone = "info", icon, action, priority, ...options }) {
      return base.add({
        ...definedFields(options),
        id,
        type: tone,
        priority: priority ?? priorityOf(tone),
        data: { tone, icon },
        actionProps: action && actionProps(id, action),
      });
    },
    update(id, { tone, icon, action, priority, ...options }) {
      base.update(id, (previous) => {
        const nextTone = tone ?? previous.data?.tone ?? "info";
        return {
          ...definedFields(options),
          type: nextTone,
          priority: priority ?? (tone ? priorityOf(tone) : previous.priority),
          data: { tone: nextTone, icon: icon !== undefined ? icon : previous.data?.icon },
          ...(action && { actionProps: actionProps(id, action) }),
        };
      });
    },
    dismiss(id) {
      base.close(id);
    },
  };
  baseManagers.set(manager, base);
  return manager;
}

/**
 * The default toast manager, used by every `Toaster` that gets no `manager`.
 * Call it from anywhere, React component or not:
 *
 * ```ts
 * import { toast } from "@matzarpellon/ui";
 *
 * const id = toast.add({ tone: "success", title: "Changes saved" });
 * toast.update(id, { description: "Synced with the server" });
 * toast.dismiss(id);
 * ```
 */
export const toast = createToastManager();
