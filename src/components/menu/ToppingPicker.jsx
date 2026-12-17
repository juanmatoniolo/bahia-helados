"use client";
import { MAX_TOPPINGS, formatPrice } from "@/lib/site";
import s from "./menu.module.css";

/** Toppings opcionales: cada uno suma su precio al producto. */
export default function ToppingPicker({ toppings, value, onChange, name = "toppings" }) {
  if (!toppings || toppings.length === 0) return null;
  const full = value.length >= MAX_TOPPINGS;

  function toggle(id) {
    if (value.includes(id)) onChange(value.filter((v) => v !== id));
    else if (!full) onChange([...value, id]);
  }

  return (
    <fieldset className={s.flavorGroup}>
      <legend className={s.flavorLegend}>¿Le sumás un topping?</legend>
      <p className={s.flavorCount}>Opcional, hasta {MAX_TOPPINGS}</p>
      <ul className={s.flavorList}>
        {toppings.map((t) => {
          const checked = value.includes(t.id);
          return (
            <li key={t.id}>
              <label className={s.flavor}>
                <input
                  type="checkbox"
                  name={name}
                  value={t.id}
                  checked={checked}
                  disabled={!checked && full}
                  onChange={() => toggle(t.id)}
                />
                <span className={s.toppingText}>
                  <span>{t.nombre}</span>
                  <small className={s.toppingPrice}>{t.valor > 0 ? `+ ${formatPrice(t.valor)}` : "Sin cargo"}</small>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
