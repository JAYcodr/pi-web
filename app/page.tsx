import { Suspense } from "react";
import { AppShell } from "@/components/AppShell";
import { Providers } from "@/components/Providers";

export default function Home() {
  return (
    <Providers>
      <Suspense>
        <AppShell />
      </Suspense>
    </Providers>
  );
}
