import { useSyncExternalStore } from "react";

const SET_GLOBALS_EVENT_TYPE = "openai:set_globals" as const;

type SetGlobalsEvent = CustomEvent<{
  globals: Partial<OpenAiGlobals>;
}>;

// Minimal type definitions for window.openai
declare global {
  interface Window {
    openai?: {
      toolInput?: unknown;
      toolOutput?: unknown;
      toolResponseMetadata?: unknown;
      widgetState?: unknown;
      setWidgetState?: (state: unknown) => void;
      callTool?: (name: string, args: unknown) => Promise<{
        structuredContent?: unknown;
        content?: Array<{ type: string; text?: string }>;
      }>;
      requestClose?: () => void;
      theme?: "light" | "dark";
      displayMode?: "inline" | "pip" | "fullscreen";
      locale?: string;
      maxHeight?: number;
    };
  }
}

type OpenAiGlobals = NonNullable<typeof window.openai>;

export function useOpenAiGlobal<K extends keyof OpenAiGlobals>(
  key: K
): OpenAiGlobals[K] {
  return useSyncExternalStore(
    (onChange) => {
      const handleSetGlobal = (event: SetGlobalsEvent) => {
        const value = event.detail?.globals[key];
        if (value === undefined) {
          return;
        }
        onChange();
      };

      window.addEventListener(SET_GLOBALS_EVENT_TYPE, handleSetGlobal, {
        passive: true,
      });

      return () => {
        window.removeEventListener(SET_GLOBALS_EVENT_TYPE, handleSetGlobal);
      };
    },
    () => window.openai?.[key]
  );
}

export function useToolInput() {
  return useOpenAiGlobal("toolInput");
}

export function useToolOutput<T = unknown>(): T | undefined {
  return useOpenAiGlobal("toolOutput") as T | undefined;
}

export function useToolResponseMetadata() {
  return useOpenAiGlobal("toolResponseMetadata");
}

