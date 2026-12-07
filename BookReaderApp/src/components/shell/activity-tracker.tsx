"use client";

import { useEffect } from "react";

const INTERVAL_MS = 30_000;

/**
 * Sends a heartbeat while the tab is visible, so the report can show time
 * spent in the app. The server only credits close heartbeats, so a hidden or
 * sleeping tab adds nothing.
 */
export function ActivityTracker() {
  useEffect(() => {
    const ping = () => {
      if (document.visibilityState !== "visible") return;
      void fetch("/api/activity", { method: "POST", keepalive: true }).catch(() => {});
    };
    ping();
    const id = window.setInterval(ping, INTERVAL_MS);
    document.addEventListener("visibilitychange", ping);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", ping);
    };
  }, []);
  return null;
}
