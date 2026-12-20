"use client";
import { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { flavorName, flavorSlots, flavorsByType, slugText } from "@/lib/site";
import s from "./menu.module.css";

const SEARCH_FROM = 12;

/**
 * Sabores de un producto. `value` es una lista de ids por pote: los productos comunes tienen uno solo;
 * las promos con varios potes muestran uno por vez, con sus sabores propios.
 */
export default function FlavorPicker({ product, sabores, value, onChange, open, onOpen, name = "sabores" }) {
  const slots = flavorSlots(product);
  const rootRef = useRef(null);

  if (!sabores || sabores.length === 0) {
    return <p className="hint">Todavía no cargamos los sabores. Escribilos en Aclaraciones.</p>;
  }

  const setSlot = (i) => (ids) => onChange(slots.map((_, j) => (j === i ? ids : value[j] || [])));

  if (slots.length === 1) {
    return <SlotPicker max={slots[0].max} sabores={sabores} value={value[0] || []} onChange={setSlot(0)} name={name} />;
  }

  const byId = new Map(sabores.map((f) => [f.id, f]));

  function goTo(i) {
    onOpen(i);
    // Al cerrarse el pote anterior el contenido se corre: se vuelve al encabezado del que se abrió.
    requestAnimationFrame(() => {
      const head = rootRef.current?.querySelectorAll("[data-slot]")[i];
      head?.focus({ preventScroll: true });
      head?.scrollIntoView({ block: "start" });
    });
  }

  return (
    <div ref={rootRef} className={s.slots} role="group" aria-label="Sabores de cada uno">
      <p className={s.flavorLegend}>Elegí los sabores de cada uno</p>
      {slots.map((slot, i) => {
        const ids = value[i] || [];
        const names = ids.map((id) => byId.get(id)).filter(Boolean).map(flavorName).join(", ");
        const isOpen = open === i;
        const next = slots.findIndex((_, j) => j !== i && !(value[j] || []).length);
        return (
          <div key={i} className={s.slot}>
            <button
              type="button"
              data-slot
              className={s.slotHead}
              aria-expanded={isOpen}
              aria-controls={`${name}-pote-${i}`}
              onClick={() => (isOpen ? onOpen(-1) : goTo(i))}
            >
              <span className={s.slotText}>
                <span className={s.slotName}>{slot.label}</span>
                <span className={names ? s.slotPicked : s.slotEmpty}>{names || "Falta elegir"}</span>
              </span>
              <ChevronDown size={20} aria-hidden className={s.slotIcon} />
            </button>
            <div id={`${name}-pote-${i}`} hidden={!isOpen} className={s.slotBody}>
              {isOpen ? (
                <>
                  <SlotPicker max={slot.max} label={slot.label} sabores={sabores} value={ids} onChange={setSlot(i)} name={`${name}-${i}`} />
                  {ids.length && next >= 0 ? (
                    <div className={s.slotNext}>
                      <button type="button" className="btn btn-primary btn-block" onClick={() => goTo(next)}>
                        Seguir con {slots[next].label}
                      </button>
                    </div>
                  ) : null}
                </>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SlotPicker({ max, label = "", sabores, value, onChange, name }) {
  const [query, setQuery] = useState("");

  const full = value.length >= max;
  const q = slugText(query);
  const visible = q ? sabores.filter((f) => slugText(f.nombre).includes(q)) : sabores;

  function toggle(id) {
    if (value.includes(id)) onChange(value.filter((v) => v !== id));
    else if (!full) onChange([...value, id]);
  }

  return (
    <fieldset className={s.flavorGroup}>
      <legend className={label ? "visually-hidden" : s.flavorLegend}>{label ? `Sabores de ${label}` : "Elegí tus sabores"}</legend>
      <p className={s.flavorCount} aria-live="polite">
        {value.length} de {max} elegidos
      </p>
      {sabores.length > SEARCH_FROM ? (
        <input
          type="search"
          className={`input ${s.flavorSearch}`}
          aria-label="Buscar sabor"
          placeholder="Buscar sabor"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      ) : null}
      {visible.length === 0 ? (
        <p className="hint">No encontramos ese sabor.</p>
      ) : (
        flavorsByType(visible).map((t) => (
          <div key={t.id} role="group" aria-label={t.label} className={s.flavorType}>
            <p className={s.flavorTypeTitle} aria-hidden>
              {t.short}
            </p>
            <ul className={s.flavorList}>
              {t.items.map((f) => {
                const checked = value.includes(f.id);
                return (
                  <li key={f.id}>
                    <label className={s.flavor}>
                      <input
                        type="checkbox"
                        name={name}
                        value={f.id}
                        checked={checked}
                        disabled={!checked && full}
                        onChange={() => toggle(f.id)}
                      />
                      <span>{f.nombre}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      )}
    </fieldset>
  );
}
