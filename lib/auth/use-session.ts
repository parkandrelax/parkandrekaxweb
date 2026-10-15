"use client";

import { useEffect, useState } from "react";
import type { AdminSession } from "@/lib/data/types";
import { readSession } from "./session";

/** Current admin profile; read after mount so SSR and client markup match. */
export function useSession(): AdminSession | null {
  const [session, setSession] = useState<AdminSession | null>(null);
  useEffect(() => setSession(readSession()), []);
  return session;
}
