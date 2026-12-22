"use client";

import type { ReactNode } from "react";

import { useIsHydrated } from "@/shared/hooks/useIsHydrated";

interface ClientOnlyProps {
  children: ReactNode;
  fallback: ReactNode;
}

/** Keeps `children` out of the server render — they only mount in the browser. */
export const ClientOnly = ({ children, fallback }: ClientOnlyProps) => {
  const isHydrated = useIsHydrated();

  return isHydrated ? children : fallback;
};
