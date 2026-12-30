"use client";

import { useSmooth } from "@/hooks/use-smooth";

/** For pages that are made on the server. */
export function Smooth() {
  useSmooth();
  return null;
}
