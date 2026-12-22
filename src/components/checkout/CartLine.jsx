"use client";
import { useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import Stepper from "@/components/ui/Stepper";
import Sheet from "@/components/ui/Sheet";
import FlavorPicker from "@/components/menu/FlavorPicker";
import MissingFlavors, { focusSlot } from "@/components/menu/MissingFlavors";
import ProductImage from "@/components/menu/ProductImage";
import { removeItem, splitItem, updateItem } from "@/lib/cart";
import { comboText, flavorName, flavorsForCart, formatPrice, groupPotes, hasFlavors, orderSlots, potesToppings, toppingIds, toppingsText, toppingsTotal, unitPrice } from "@/lib/site";
import s from "./checkout.module.css";

export default function CartLine({ line, sabores = [], toppings = [] }) {
  const { product } = line;
  const [nota, setNota] = useState(line.nota || "");
  const [editing, setEditing] = useState(false);
  // Sabores de cada pote, y su salsa y adicional (ids), en el mismo orden.
  const [draft, setDraft] = useState([]);
  const [draftExtras, setDraftExtras] = useState([]);
  const [openSlot, setOpenSlot] = useState(0);
  const [asking, setAsking] = useState(false);
  const pickerRef = useRef(null);
  const notaId = `nota-${line.key}`;
  const flavorsEditable = hasFlavors(product) && sabores.length > 0;
  const potToppings = product.aceptaToppings ? toppings : [];
  const toppingsEditable = potToppings.length > 0;
  const hasToppings = line.potes.some((p) => p.salsa || p.adicional);
  const extrasTotal = toppingsTotal(line.potes);
  // Una línea de varios potes iguales se edita pote por pote, como al pedirlos.
  const slots = orderSlots(product, line.qty);
  const perPote = !product.incluye?.length && slots.length > 1;
  const draftAdicionales = toppingsTotal(potesToppings(product, draftExtras, potToppings, slots.length));
  const draftTotal = perPote ? unitPrice(product) * line.qty + draftAdicionales : (unitPrice(product) + draftAdicionales) * line.qty;

  function openEditor() {
    const current = line.potes.map((p) => p.sabores.map((f) => f.id));
    const currentExtras = line.potes.map(toppingIds);
    setDraft(perPote ? slots.map(() => current[0] || []) : current);
    setDraftExtras(perPote ? slots.map(() => currentExtras[0] || []) : currentExtras);
    const firstEmpty = line.potes.findIndex((p) => p.sabores.length === 0);
    setOpenSlot(perPote ? (current[0]?.length ? -1 : 0) : flavorsEditable ? Math.max(0, firstEmpty) : 0);
    setEditing(true);
  }

  function save(chosen) {
    if (flavorsEditable && chosen.some((ids) => ids.length === 0)) {
      setAsking(true);
      return;
    }
    const extras = toppingsEditable ? slots.map((_, i) => draftExtras[i] || []) : [];
    // Cambiar sabores, salsa o adicional cambia la key y remonta la línea: primero se cierra la hoja.
    setEditing(false);
    if (perPote) {
      // Si los potes quedan distintos, la línea se parte en una por combinación.
      const current = line.potes[0]?.sabores.map((f) => f.id) || [];
      splitItem(
        line.key,
        groupPotes(flavorsEditable ? chosen : slots.map(() => current), extras).map((g) => ({
          qty: g.qty,
          ...flavorsForCart(product, [g.ids]),
          extras: [g.extras],
        })),
      );
      return;
    }
    updateItem(line.key, { ...(flavorsEditable ? flavorsForCart(product, chosen) : {}), extras });
  }

  return (
    <li className={s.line}>
      <ProductImage src={product.imagen} alt="" width={160} className={s.lineImg} />
      <div className={s.lineBody}>
        <div className={s.lineTop}>
          <h3 className={s.lineName}>{product.nombre}</h3>
          <span className={s.lineTotal}>{formatPrice(line.total)}</span>
        </div>
        <p className={s.lineUnit}>
          {formatPrice(line.unit)} c/u
          {extrasTotal > 0 ? ` (${product.categoria === "promos" ? "promo" : "helado"} ${formatPrice(unitPrice(product))} + adicionales ${formatPrice(extrasTotal)})` : ""}
        </p>
        {comboText(product) ? <p className={s.lineExtras}>Trae {comboText(product)}</p> : null}
        {line.potes.map((p, i) => {
          const extras = toppingsText(p);
          return p.sabores.length || extras ? (
            <p key={i} className={s.lineExtras}>
              {p.label ? <strong>{p.label}: </strong> : <span className="visually-hidden">Sabores: </span>}
              {[p.sabores.map(flavorName).join(", "), extras].filter(Boolean).join(" · ")}
            </p>
          ) : null;
        })}
        {line.needsFlavors ? <p className="error-text">{line.potes.length > 1 ? "Faltan los sabores de alguno de los potes. Tocá Cambiar sabores." : "Los sabores que elegiste ya no están. Elegí otros."}</p> : null}

        {flavorsEditable || toppingsEditable ? (
          <div className={s.editRow}>
            {flavorsEditable ? (
              <button type="button" className={s.editBtn} onClick={openEditor}>
                Cambiar sabores
              </button>
            ) : null}
            {toppingsEditable ? (
              <button type="button" className={s.editBtn} onClick={openEditor}>
                {hasToppings ? (
                  "Cambiar salsa o adicional"
                ) : (
                  <>
                    <Plus size={16} aria-hidden /> Agregar salsa o adicional
                  </>
                )}
              </button>
            ) : null}
          </div>
        ) : null}

        <div className={s.lineField}>
          <label htmlFor={notaId}>Aclaraciones</label>
          <input
            id={notaId}
            className="input"
            value={nota}
            maxLength={200}
            placeholder="Ej: con cucharitas"
            onChange={(e) => setNota(e.target.value)}
            onBlur={() => {
              if (nota.trim() !== (line.nota || "")) updateItem(line.key, { nota: nota.trim() });
            }}
          />
        </div>

        <div className={s.lineActions}>
          <Stepper size="sm" value={line.qty} min={1} max={99} onChange={(qty) => updateItem(line.key, { qty })} />
          <button type="button" className={s.removeBtn} onClick={() => removeItem(line.key)}>
            <Trash2 size={18} aria-hidden /> Quitar
          </button>
        </div>
      </div>

      {flavorsEditable || toppingsEditable ? (
        <Sheet
          open={editing}
          onClose={() => setEditing(false)}
          title={product.nombre}
          footer={
            <button
              type="button"
              className="btn btn-primary btn-lg btn-block"
              disabled={flavorsEditable && draft.every((ids) => ids.length === 0)}
              onClick={() => save(draft)}
            >
              Listo · {formatPrice(draftTotal)}
            </button>
          }
        >
          {editing ? (
            <div ref={pickerRef}>
              <FlavorPicker
                product={product}
                sabores={sabores}
                value={draft}
                onChange={setDraft}
                open={openSlot}
                onOpen={setOpenSlot}
                name={`sabores-${line.key}`}
                slots={slots}
                toppings={potToppings}
                extras={draftExtras}
                onExtrasChange={setDraftExtras}
              />
              {asking ? (
                <MissingFlavors
                  product={product}
                  sabores={sabores}
                  picked={draft}
                  slots={slots}
                  action="guardar"
                  onClose={() => setAsking(false)}
                  onChoose={(i) => {
                    setAsking(false);
                    setOpenSlot(i);
                    focusSlot(pickerRef.current, i);
                  }}
                  onRepeat={(all) => {
                    setAsking(false);
                    save(all);
                  }}
                />
              ) : null}
            </div>
          ) : null}
        </Sheet>
      ) : null}
    </li>
  );
}
