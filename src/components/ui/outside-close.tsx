"use client";

import { useEffect } from "react";

// Cierra los <details> tipo popover cuando se hace click fuera de ellos.
const SELECTOR = "details.vlt-dd, details.vlt-belldd, details.vlt-ms, details.vlt-mnav-more, details.vlt-usermenu, details.vlt-datedd";

export function OutsideClose() {
  useEffect(() => {
    function onDown(e: PointerEvent) {
      const target = e.target as Node;
      document.querySelectorAll<HTMLDetailsElement>(SELECTOR).forEach((d) => {
        if (d.open && !d.contains(target)) d.open = false;
      });
    }
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, []);
  return null;
}
