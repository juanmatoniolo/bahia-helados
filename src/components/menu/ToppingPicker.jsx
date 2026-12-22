"use client";
import { TOPPING_KINDS, formatPrice } from "@/lib/site";
import s from "./menu.module.css";

/**
 * Salsa y adicional de un pote: como mucho uno de cada uno, los dos opcionales.
 * `value` son los ids elegidos; la salsa no tiene cargo y el adicional suma su precio.
 */
export default function ToppingPicker({ toppings, value, onChange, name = "toppings" }) {
  if (!toppings || toppings.length === 0) return null;
  const byId = new Map(toppings.map((t) => [t.id, t]));

  function choose(kind, id) {
    // Saca lo que había de ese tipo y pone lo nuevo (o nada, con "Sin ...").
    const rest = value.filter((v) => byId.get(v) && byId.get(v).tipo !== kind);
    onChange(id ? [...rest, id] : rest);
  }

  return TOPPING_KINDS.map((k) => {
    const items = toppings.filter((t) => t.tipo === k.id);
    if (!items.length) return null;
    const current = value.find((v) => byId.get(v)?.tipo === k.id) || "";
    const groupName = `${name}-${k.id}`;
    return (
      <fieldset key={k.id} className={s.flavorGroup}>
        <legend className={s.flavorLegend}>¿Le sumás {k.id === "salsa" ? "una salsa" : "un adicional"}?</legend>
        <p className={s.flavorCount}>{k.id === "salsa" ? "Opcional, una sin cargo" : "Opcional, uno"}</p>
        <ul className={s.flavorList}>
          <li>
            <label className={s.flavor}>
              <input type="radio" name={groupName} value="" checked={!current} onChange={() => choose(k.id, "")} />
              <span>{k.none}</span>
            </label>
          </li>
          {items.map((t) => (
            <li key={t.id}>
              <label className={s.flavor}>
                <input type="radio" name={groupName} value={t.id} checked={current === t.id} onChange={() => choose(k.id, t.id)} />
                <span className={s.toppingText}>
                  <span>{t.nombre}</span>
                  <small className={s.toppingPrice}>{t.valor > 0 ? `+ ${formatPrice(t.valor)}` : "Sin cargo"}</small>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
    );
  });
}
