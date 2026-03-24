"use client";

import { useEffect } from "react";

const SUPPRESSED = ["rejected", "cancel"];

export default function SuppressWalletErrors() {
  useEffect(() => {
    const handler = (event: PromiseRejectionEvent) => {
      const msg = event.reason instanceof Error
        ? event.reason.message
        : String(event.reason ?? "");
      if (SUPPRESSED.some((s) => msg.toLowerCase().includes(s))) {
        event.preventDefault();
      }
    };
    window.addEventListener("unhandledrejection", handler, { capture: true });
    return () => window.removeEventListener("unhandledrejection", handler, { capture: true });
  }, []);

  return null;
}
