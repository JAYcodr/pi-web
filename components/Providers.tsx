"use client";

import { I18nProvider } from "@/lib/i18n";
import zhCN from "@/lib/locales/zh-CN";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return <I18nProvider messages={zhCN}>{children}</I18nProvider>;
}
