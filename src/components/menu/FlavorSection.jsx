"use client";
import { useState } from "react";
import { formatPrice } from "@/lib/site";
import s from "./menu.module.css";

/** Toppings con su precio: se suman al elegir un cucurucho o un pote. */
export function ToppingSection({ toppings }) {
  if (!toppings || toppings.length === 0) return null;
  return (
    <section id="cat-toppings" className={s.section} aria-labelledby="h-toppings">
      <h2 id="h-toppings" className={s.sectionTitle}>
        Toppings
      </h2>
      <p className={s.sectionNote}>Sumalos a tu cucurucho o tu pote.</p>
      <ul className={s.flavorTags}>
        {toppings.map((t) => (
          <li key={t.id} className={s.flavorTag}>
            <span className={s.flavorName}>{t.nombre}</span>
            <span className={s.toppingPrice}>{t.valor > 0 ? `+ ${formatPrice(t.valor)}` : "Sin cargo"}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

const LIMIT = 12;

export default function FlavorSection({ sabores }) {
  const [all, setAll] = useState(false);
  if (!sabores || sabores.length === 0) return null;
  const more = sabores.length > LIMIT;

  return (
    <section id="cat-sabores" className={s.section} aria-labelledby="h-sabores">
      <h2 id="h-sabores" className={s.sectionTitle}>
        Sabores
      </h2>
      <p className={s.sectionNote}>Elegilos al armar tu cucurucho o tu pote.</p>
      <ul className={s.flavorTags}>
        {sabores.map((f, i) => (
          <li key={f.id} className={s.flavorTag} hidden={more && !all && i >= LIMIT}>
            <span className={s.flavorName}>{f.nombre}</span>
            {f.descripcion ? <span className={s.flavorDesc}>{f.descripcion}</span> : null}
          </li>
        ))}
      </ul>
      {more ? (
        <button type="button" className={`btn btn-ghost ${s.flavorMore}`} aria-expanded={all} onClick={() => setAll((v) => !v)}>
          {all ? "Ver menos" : `Ver los ${sabores.length} sabores`}
        </button>
      ) : null}
    </section>
  );
}
