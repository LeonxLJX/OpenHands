import { create } from "zustand";
import type { ErrorClassification } from "@openhands/typescript-client";

/**
 * "connection" errors auto-clear once connectivity recovers; "conversation"
 * errors (e.g. a wrong API key) are sticky and clear only on an explicit user
 * action (dismiss, retry, new message).
 */
export type ErrorMessageType = "connection" | "conversation";

/** Which conversation socket produced the error. */
export type ErrorMessageRole = "main" | "planner";

export interface ErrorEntry {
  errorMessage: string;
  errorType: ErrorMessageType;
  errorCode: string | null;
  errorClassification: ErrorClassification | null;
}

interface ErrorMessageState {
  main: ErrorEntry | null;
  planner: ErrorEntry | null;
}

interface ErrorMessageActions {
  /** Store an error for a given role. Defaults to "main". */
  setErrorMessage: (
    message: string,
    type?: ErrorMessageType,
    code?: string | null,
    classification?: ErrorClassification | null,
    role?: ErrorMessageRole,
  ) => void;
  /**
   * Dismiss a single role's error. Omitting `role` clears both - used by the
   * conversation-switch effect in `conversation.tsx` and the global
   * reconnect() in `conversation-websocket-context.tsx`.
   */
  removeErrorMessage: (role?: ErrorMessageRole) => void;
  /**
   * Clear only transient connection errors. Omitting `role` clears both
   * roles' connection errors (used by page-visibility reconnect after the tab
   * returns to foreground).
   */
  clearConnectionError: (role?: ErrorMessageRole) => void;
}

type ErrorMessageStore = ErrorMessageState & ErrorMessageActions;

const emptyState: ErrorMessageState = { main: null, planner: null };

export const useErrorMessageStore = create<ErrorMessageStore>((set) => ({
  ...emptyState,

  setErrorMessage: (
    message: string,
    type: ErrorMessageType = "conversation",
    code: string | null = null,
    classification: ErrorClassification | null = null,
    role: ErrorMessageRole = "main",
  ) =>
    set(() => ({
      [role]: { errorMessage: message, errorType: type, errorCode: code, errorClassification: classification },
    } as Pick<ErrorMessageState, ErrorMessageRole>),

  removeErrorMessage: (role?: ErrorMessageRole) =>
    set(() => (role ? { [role]: null } : { ...emptyState }) as Partial<ErrorMessageState>),

  clearConnectionError: (role?: ErrorMessageRole) =>
    set((state) => {
      const targets = role ? [role] : (["main", "planner"] as ErrorMessageRole[]);
      const next: Partial<ErrorMessageState> = {};
      for (const r of targets) {
        const entry = state[r];
        if (entry && entry.errorType === "connection") {
          next[r] = null;
        }
      }
      return next;
    }),
}));
