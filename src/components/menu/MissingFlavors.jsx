"use client";
import { useEffect, useId, useRef } from "react";
import { flavorName, flavorSlots } from "@/lib/site";
import s from "./menu.module.css";

/** Completa los potes vacíos con los sabores del primero que ya tiene, sin pasar el máximo de cada uno. */
function repeatFlavors(slots, picked) {
  const source = picked.find((ids) => ids.length) || [];
  return slots.map((slot, i) => (picked[i]?.length ? picked[i] : source.slice(0, slot.max)));
}

/**
 * Aviso cuando a una promo le faltan los sabores de algún pote: elegirlos o repetir los del que ya está.
 * Es un <dialog> propio porque se abre encima de la ficha, que también es un diálogo modal.
 */
export default function MissingFlavors({ product, sabores, picked, action, onChoose, onRepeat, onClose, slots: given }) {
  const ref = useRef(null);
  const titleId = useId();
  const slots = given || flavorSlots(product);
  const missing = slots.map((slot, i) => ({ ...slot, i })).filter(({ i }) => !picked[i]?.length);
  const from = picked.findIndex((ids) => ids.length);
  const byId = new Map(sabores.map((f) => [f.id, f]));
  const names = from < 0 ? "" : picked[from].map((id) => byId.get(id)).filter(Boolean).map(flavorName).join(", ");

  useEffect(() => {
    const d = ref.current;
    if (!d.open) d.showModal();
    return () => d.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={s.alert}
      role="alertdialog"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={s.alertBody}>
        <h2 id={titleId} className={s.alertTitle}>
          Faltan sabores
        </h2>
        <p>
          Todavía no elegiste los sabores de <strong>{missing.map((m) => m.label).join(", ")}</strong>.
        </p>
        {names ? (
          <p className={s.alertNote}>
            En {slots[from].label} elegiste: {names}.
          </p>
        ) : null}
        <button type="button" className="btn btn-primary btn-lg btn-block" onClick={() => onChoose(missing[0].i)}>
          Elegir los que faltan
        </button>
        {names ? (
          <button type="button" className="btn btn-ghost btn-lg btn-block" onClick={() => onRepeat(repeatFlavors(slots, picked))}>
            Repetir los mismos y {action}
          </button>
        ) : null}
      </div>
    </dialog>
  );
}

/** Lleva al encabezado del pote `i` dentro de `root`, después de que se abra. */
export function focusSlot(root, i) {
  requestAnimationFrame(() => {
    const head = root?.querySelectorAll("[data-slot]")[i];
    head?.focus({ preventScroll: true });
    head?.scrollIntoView({ block: "start" });
  });
}
