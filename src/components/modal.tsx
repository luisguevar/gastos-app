"use client";

import { useEffect } from "react";
import { IconX } from "@tabler/icons-react";

export function Iv2Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="vlt-modal" style={{ display: "flex" }} role="dialog" aria-modal="true" aria-label={title}>
      <div className="vlt-modal-bg" onClick={onClose} />
      <div className="vlt-modal-card">
        <div className="vlt-modal-head">
          <div>
            <div className="vlt-modal-t">{title}</div>
            {subtitle ? <div className="vlt-sub">{subtitle}</div> : null}
          </div>
          <button type="button" className="vlt-modal-x" onClick={onClose} aria-label="Cerrar">
            <IconX size={18} />
          </button>
        </div>
        <div className="vlt-modal-body">{children}</div>
      </div>
    </div>
  );
}
