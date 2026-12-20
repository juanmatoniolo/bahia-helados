"use client";
import { normalizeProduct, resolveCombo } from "@/lib/menu-shared";
import { comboText, encodeCombo, flavorsHint, isFlavor } from "@/lib/site";
import ProductImage from "@/components/menu/ProductImage";
import { Price } from "@/components/menu/ProductRow";
import m from "@/components/menu/menu.module.css";
import s from "./dashboard.module.css";

/** Vista previa del producto tal como se verá en la carta. */
export default function PublishPreview({ data, products }) {
  const p = resolveCombo(normalizeProduct("preview", { ...data, ingredientes: encodeCombo(data) }), products || []);
  const flavor = isFlavor(p);
  return (
    <div className={s.preview} aria-label="Vista previa en la carta">
      <p className={s.previewLabel}>Así se ve en la carta{p.oculto ? " (oculto)" : ""}</p>
      <div className={m.row} style={{ opacity: p.oculto ? 0.5 : 1 }}>
        <div className={m.rowText}>
          <p className={m.rowName}>{p.nombre}</p>
          {p.descripcion ? <p className={m.rowDesc}>{p.descripcion}</p> : null}
          {comboText(p) ? <p className={m.rowDesc}>Trae {comboText(p)}</p> : null}
          {flavorsHint(p) ? <p className={m.flavorHint}>{flavorsHint(p)}</p> : null}
          <div className={m.rowMeta}>
            {flavor ? null : <Price product={p} />}
            {p.oferta ? <span className={m.badge}>Oferta</span> : null}
          </div>
        </div>
        <ProductImage src={p.imagen} alt="" width={240} className={m.rowImg} />
      </div>
      {flavor ? <p className="hint">Así se lista: {p.nombre}</p> : null}
    </div>
  );
}
