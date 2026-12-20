"use client";
import { Plus, Trash2 } from "lucide-react";
import { productLabel } from "@/lib/menu-shared";
import { CATEGORIES, MAX_COMBO_ITEMS, MAX_COMBO_QTY, canGoInCombo } from "@/lib/site";
import s from "./dashboard.module.css";

/** Qué trae la promo: productos de la carta (con sus sabores) y lo que no está en la carta. */
export default function ComboFields({ incluye, extras, products, onIncluye, onExtras }) {
  const options = (products || []).filter(canGoInCombo);
  const groups = CATEGORIES.map((c) => ({ ...c, items: options.filter((p) => p.categoria === c.id) })).filter((g) => g.items.length);
  const patch = (i, change) => onIncluye(incluye.map((x, j) => (j === i ? { ...x, ...change } : x)));

  return (
    <div className={s.combo}>
      <p className="hint">
        Elegí productos que ya tenés cargados. Si la promo trae 2 potes, el cliente elige los sabores de cada pote por separado.
      </p>

      {products ? (
        <>
          {incluye.length ? (
            <ul className={s.comboList}>
              {incluye.map((x, i) => {
                const p = options.find((o) => o.id === x.id);
                const missing = Boolean(x.id) && !p;
                return (
                  <li key={i} className={s.comboItem}>
                    <div className={s.comboRow}>
                      <label className="field">
                        <span>Cantidad</span>
                        <select className="input" value={x.qty} onChange={(e) => patch(i, { qty: Number(e.target.value) })}>
                          {Array.from({ length: MAX_COMBO_QTY }, (_, n) => n + 1).map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="field">
                        <span>Producto</span>
                        <select
                          className="input"
                          value={x.id}
                          aria-invalid={missing ? "true" : undefined}
                          onChange={(e) => patch(i, { id: e.target.value, fijo: false })}
                        >
                          <option value="">Elegí un producto</option>
                          {missing ? <option value={x.id}>Producto borrado</option> : null}
                          {groups.map((g) => (
                            <optgroup key={g.id} label={g.label}>
                              {g.items.map((o) => (
                                <option key={o.id} value={o.id}>
                                  {productLabel(o, options)}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </label>
                      <button
                        type="button"
                        className={s.iconAction}
                        aria-label={`Quitar ${p?.nombre || "producto"} de la promo`}
                        onClick={() => onIncluye(incluye.filter((_, j) => j !== i))}
                      >
                        <Trash2 size={20} aria-hidden />
                      </button>
                    </div>
                    {missing ? <p className="error-text">Este producto ya no existe. Elegí otro o quitalo.</p> : null}
                    {p?.maxSabores > 0 ? (
                      <label className={s.check}>
                        <input type="checkbox" checked={!x.fijo} onChange={(e) => patch(i, { fijo: !e.target.checked })} />
                        <span>
                          El cliente elige hasta {p.maxSabores} {p.maxSabores === 1 ? "sabor" : "sabores"}
                          {x.qty > 1 ? " en cada uno" : ""}
                        </span>
                      </label>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : null}
          {incluye.length < MAX_COMBO_ITEMS ? (
            <button type="button" className={`${s.pill} ${s.pillAdd} ${s.comboAdd}`} onClick={() => onIncluye([...incluye, { id: "", qty: 1, fijo: false }])}>
              <Plus size={16} aria-hidden /> Agregar producto a la promo
            </button>
          ) : null}
        </>
      ) : (
        <p className="hint">Cargando tus productos...</p>
      )}

      <label className="field">
        <span>También trae (lo que no está en la carta)</span>
        <input className="input" value={extras} maxLength={245} onChange={(e) => onExtras(e.target.value)} placeholder="Ej: 1 champagne" />
        <span className="hint">Si son varias cosas, separalas con comas. Hasta 40 letras cada una.</span>
      </label>
    </div>
  );
}
