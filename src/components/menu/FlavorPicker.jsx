"use client";
import { useState } from "react";
import { flavorsByType, slugText } from "@/lib/site";
import s from "./menu.module.css";

const SEARCH_FROM = 12;

export default function FlavorPicker({ product, sabores, value, onChange, name = "sabores" }) {
  const [query, setQuery] = useState("");
  const max = product.maxSabores;

  if (!sabores || sabores.length === 0) {
    return <p className="hint">Todavía no cargamos los sabores. Escribilos en Aclaraciones.</p>;
  }

  const full = value.length >= max;
  const q = slugText(query);
  const visible = q ? sabores.filter((f) => slugText(f.nombre).includes(q)) : sabores;

  function toggle(id) {
    if (value.includes(id)) onChange(value.filter((v) => v !== id));
    else if (!full) onChange([...value, id]);
  }

  return (
    <fieldset className={s.flavorGroup}>
      <legend className={s.flavorLegend}>Elegí tus sabores</legend>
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
