import { flavorsByType } from "@/lib/site";
import s from "./menu.module.css";

/** Sabores al final de la carta, separados en agua y crema. */
export default function FlavorSection({ sabores }) {
  const types = flavorsByType(sabores);
  if (types.length === 0) return null;

  return (
    <section id="cat-sabores" className={s.section} aria-labelledby="h-sabores">
      <div className={s.sectionHead}>
        <h2 id="h-sabores" className={s.sectionTitle}>
          Sabores
        </h2>
        <p className={s.sectionNote}>Elegilos al armar tu cucurucho o tu pote.</p>
      </div>
      <div>
        {types.map((t) => (
          <div key={t.id} className={s.flavorType}>
            <h3 className={s.flavorTypeTitle}>{t.short}</h3>
            <ul className={s.flavorTags}>
              {t.items.map((f) => (
                <li key={f.id} className={s.flavorTag}>
                  <span className={s.flavorName}>{f.nombre}</span>
                  {f.descripcion ? <span className={s.flavorDesc}>{f.descripcion}</span> : null}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
