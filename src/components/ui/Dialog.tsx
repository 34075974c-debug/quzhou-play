"use client";

import { useEffect, useId, useRef, type MouseEvent, type ReactNode } from "react";
import { X } from "lucide-react";

type DialogProps = {
  title: string;
  label: string;
  onClose: () => void;
  beforeTitle?: ReactNode;
  children: ReactNode;
};

export default function Dialog({ title, label, onClose, beforeTitle, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingId = useId();

  useEffect(() => {
    const el = ref.current;
    const opener = document.activeElement;
    el?.showModal();
    return () => {
      el?.close();
      if (opener instanceof HTMLElement && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);

  function dismissBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const box = event.currentTarget.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) {
      onClose();
    }
  }

  return (
    <dialog ref={ref} className="qq-dialog" aria-labelledby={headingId}
      onCancel={event => { event.preventDefault(); onClose(); }} onClick={dismissBackdrop}>
      <div className="qq-dialog-cap">
        <span>{label}</span>
        <button type="button" aria-label="关闭面板" onClick={onClose}><X size={20} aria-hidden="true" /></button>
      </div>
      {beforeTitle}
      <h2 id={headingId}>{title}</h2>
      {children}
    </dialog>
  );
}
