// app/SessionProviderWrapper.tsx
/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { SessionProvider } from "next-auth/react";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  session?: any; // optional — if you want to pass initial session from server
}

export default function SessionProviderWrapper({ children, session }: Props) {
  return <SessionProvider session={session}>{children}</SessionProvider>;
}
