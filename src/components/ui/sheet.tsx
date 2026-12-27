"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** Yerleşik <dialog>: odak içeride kalır, Esc ve dışına dokunma kapatır. */
export function Sheet({ open, onClose, label, side = "end", className = "", children }: { open: boolean; onClose: () => void; label: string; side?: "end" | "start" | "up" | "full"; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  const place = {
    end: "ms-auto h-dvh w-full sm:max-w-md panel-end", start: "me-auto h-dvh w-full max-w-sm panel-start", full: "h-dvh w-full",
    up: "mt-auto w-full max-h-[90dvh] panel-up sm:m-auto sm:max-w-lg",
  }[side];
  return (
    <dialog ref={ref} aria-label={label} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }} className={`fixed inset-0 bg-paper p-0 ${place} ${className}`}>
      {open && children}
    </dialog>
  );
}
