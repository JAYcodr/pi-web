"use client";

import { createContext, useContext, type ReactNode } from "react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type Locale = "zh-CN";

/** Deep-nested dictionary: keys are dot-separated paths. */
export type Messages = Record<string, string | Record<string, unknown>>;

interface I18nContextValue {
  locale: Locale;
  /** Translate a dot-separated key. Falls back to the key itself. */
  t: (key: string, vars?: Record<string, string | number>) => string;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const I18nContext = createContext<I18nContextValue | null>(null);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getNestedValue(obj: unknown, path: string): string | undefined {
  const parts = path.split(".");
  let current: unknown = obj;
  for (const part of parts) {
    if (current === null || current !== undefined) {
      if (typeof current === "object" && current !== null && part in (current as Record<string, unknown>)) {
        current = (current as Record<string, unknown>)[part];
      } else {
        return undefined;
      }
    } else {
      return undefined;
    }
  }
  return typeof current === "string" ? current : undefined;
}

/** Simple interpolation: replaces {key} placeholders with provided values. */
function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    key in vars ? String(vars[key]) : `{${key}}`,
  );
}

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function I18nProvider({
  locale = "zh-CN",
  messages,
  children,
}: {
  locale?: Locale;
  messages: Messages;
  children: ReactNode;
}) {
  const t = (key: string, vars?: Record<string, string | number>): string => {
    const value = getNestedValue(messages, key);
    return interpolate(value ?? key, vars);
  };

  return <I18nContext.Provider value={{ locale, t }}>{children}</I18nContext.Provider>;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    // Fallback for components rendered outside the provider (e.g. tests)
    return { locale: "zh-CN", t: (key) => key };
  }
  return ctx;
}

/** Shorthand: just get the `t` function. */
export function useT() {
  return useI18n().t;
}

// ---------------------------------------------------------------------------
// Standalone (non-React) translation for lib / hooks / server code
// ---------------------------------------------------------------------------

import zhCNMessages from "./locales/zh-CN";

function getNested(obj: unknown, path: string): string | undefined {
  const parts = path.split(".");
  let cur: unknown = obj;
  for (const p of parts) {
    if (cur === null || cur === undefined || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[p];
  }
  return typeof cur === "string" ? cur : undefined;
}

/** Standalone `t()` that doesn't need React context. Uses zh-CN directly. */
export function t(key: string, vars?: Record<string, string | number>): string {
  const value = getNested(zhCNMessages, key);
  return interpolate(value ?? key, vars);
}
