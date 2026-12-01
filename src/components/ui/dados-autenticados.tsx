"use client";

import type { ReactNode } from "react";
import { SWRConfig } from "swr";

const config = { provider: () => new Map() };

export function DadosAutenticados({ children }: { children: ReactNode }) {
  return <SWRConfig value={config}>{children}</SWRConfig>;
}
