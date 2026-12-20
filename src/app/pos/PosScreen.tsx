"use client";

import { useEffect } from "react";
import { PosApp } from "@/components/pos/PosApp";

export function PosScreen() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return <PosApp />;
}
