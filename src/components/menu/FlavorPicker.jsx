"use client";
import { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { flavorName, flavorSlots, flavorsByType, pickToppings, slugText, toppingsText } from "@/lib/site";
import { focusSlot } from "./MissingFlavors";
import ToppingPicker from "./ToppingPicker";
import s from "./menu.module.css";

const SEARCH_FROM = 12;

/**
 * Sabores de un producto, y la salsa y el adicional de cada pote. `value` y `extras` son listas de ids
 * por pote: los productos comunes tienen uno solo; las promos con varios potes (o varios potes iguales
 * pedidos juntos, vía `slots`) muestran uno por vez. `toppings` vacío = el producto no lleva.
 */
export default function FlavorPicker({
  product,
  sabores,
  value,
  onChange,
  open,
  onOpen,
  name = "sabores",
  slots: given,
  toppings = [],
  extras = [],
  onExtrasChange,
}) {
  // `slots` permite partir en varios potes un producto pedido más de una vez.
  const slots = given || flavorSlots(product);
  const rootRef = useRef(null);
  const noFlavors = !sabores || sabores.length === 0;

  if (noFlavors && toppings.length === 0) {
    return <p className="hint">Todavía no cargamos los sabores. Escribilos en Aclaraciones.</p>;
  }

  const setSlot = (i) => (ids) => onChange(slots.map((_, j) => (j === i ? ids : value[j] || [])));
  const setExtras = (i) => (ids) => onExtrasChange(slots.map((_, j) => (j === i ? ids : extras[j] || [])));

  function body(i, slot) {
    return (
      <>
        {noFlavors ? (
          <p className="hint">Todavía no cargamos los sabores. Escribilos en Aclaraciones.</p>
        ) : (
          <SlotPicker max={slot.max} label={slot.label} sabores={sabores} value={value[i] || []} onChange={setSlot(i)} name={slots.length > 1 ? `${name}-${i}` : name} />
        )}
        <ToppingPicker toppings={toppings} value={extras[i] || []} onChange={setExtras(i)} name={`${name}-extra-${i}`} />
      </>
    );
  }

  if (slots.length === 1) return body(0, slots[0]);

  const byId = new Map((sabores || []).map((f) => [f.id, f]));

  function goTo(i) {
    onOpen(i);
    // Al cerrarse el pote anterior el contenido se corre: se vuelve al encabezado del que se abrió.
    focusSlot(rootRef.current, i);
  }

  return (
    <div ref={rootRef} className={s.slots} role="group" aria-label="Sabores de cada uno">
      <p className={s.flavorLegend}>Elegí los sabores de cada uno</p>
      {slots.map((slot, i) => {
        const ids = value[i] || [];
        const flavors = ids.map((id) => byId.get(id)).filter(Boolean).map(flavorName).join(", ");
        const more = toppingsText(pickToppings(extras[i], toppings));
        const names = [flavors, more].filter(Boolean).join(" · ");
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
                <span className={names ? s.slotPicked : s.slotEmpty}>{names || (noFlavors ? "Sin salsa ni adicional" : "Falta elegir")}</span>
              </span>
              <ChevronDown size={20} aria-hidden className={s.slotIcon} />
            </button>
            <div id={`${name}-pote-${i}`} hidden={!isOpen} className={s.slotBody}>
              {isOpen ? (
                <>
                  {body(i, slot)}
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
