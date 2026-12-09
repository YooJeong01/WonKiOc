import type { ReactNode } from "react";

import { RegisterServiceWorker } from "@/shared/lib/pwa";

type ProvidersProps = {
  children: ReactNode;
};

export function Providers({ children }: ProvidersProps) {
  return (
    <>
      <RegisterServiceWorker />
      {children}
    </>
  );
}
