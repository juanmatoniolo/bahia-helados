"use client";
import { useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import Stepper from "@/components/ui/Stepper";
import Sheet from "@/components/ui/Sheet";
import FlavorPicker from "@/components/menu/FlavorPicker";
import MissingFlavors, { focusSlot } from "@/components/menu/MissingFlavors";
import ProductImage from "@/components/menu/ProductImage";
import ToppingPicker from "@/components/menu/ToppingPicker";
import { removeItem, splitItem, updateItem } from "@/lib/cart";
import { comboText, flavorName, flavorsForCart, formatPrice, groupPotes, hasFlavors, orderSlots, pickToppings, toppingsTotal, unitPrice } from "@/lib/site";
import s from "./checkout.module.css";

const toppingPrice = (t) => (t.valor > 0 ? `+${formatPrice(t.valor)}` : "sin cargo");

export default function CartLine({ line, sabores = [], toppings = [] }) {
  const { product } = line;
  const [nota, setNota] = useState(line.nota || "");
  // null = cerrado; "sabores" o "toppings" = qué se está editando.
  const [mode, setMode] = useState(null);
  // Una lista de sabores por pote.
  const [draft, setDraft] = useState([]);
  const [openSlot, setOpenSlot] = useState(0);
  const [asking, setAsking] = useState(false);
  const pickerRef = useRef(null);
  const [draftExtras, setDraftExtras] = useState([]);
  const notaId = `nota-${line.key}`;
  const flavorsEditable = hasFlavors(product) && sabores.length > 0;
  const toppingsEditable = product.aceptaToppings && toppings.length > 0;
  const chosen = line.toppings || [];
  const extrasTotal = toppingsTotal(chosen);
  // Una línea de varios potes iguales se edita pote por pote, como al pedirlos.
  const slots = orderSlots(product, line.qty);
  const perPote = !product.incluye?.length && slots.length > 1;
  const draftUnit = unitPrice(product) + toppingsTotal(pickToppings(product, draftExtras, toppings));

  function openEditor(next) {
    const current = line.potes.map((p) => p.sabores.map((f) => f.id));
    setDraft(perPote ? slots.map(() => current[0] || []) : current);
    setOpenSlot(perPote ? (current[0]?.length ? -1 : 0) : Math.max(0, line.potes.findIndex((p) => p.sabores.length === 0)));
    setDraftExtras(chosen.map((t) => t.id));
    setMode(next);
  }

  function save(chosen) {
    if (mode === "sabores" && chosen.some((ids) => ids.length === 0)) {
      setAsking(true);
      return;
    }
    // Cambiar sabores o toppings cambia la key y remonta la línea: primero se cierra la hoja.
    setMode(null);
    if (mode === "sabores" && perPote) {
      // Si los potes quedan con sabores distintos, la línea se parte en una por combinación.
      splitItem(
        line.key,
        groupPotes(chosen).map((g) => ({ qty: g.qty, ...flavorsForCart(product, [g.ids]) })),
      );
      return;
    }
    updateItem(line.key, { ...flavorsForCart(product, chosen), toppings: draftExtras });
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
          {extrasTotal > 0 ? ` (${product.categoria === "promos" ? "promo" : "helado"} ${formatPrice(unitPrice(product))} + toppings ${formatPrice(extrasTotal)})` : ""}
        </p>
        {comboText(product) ? <p className={s.lineExtras}>Trae {comboText(product)}</p> : null}
        {line.potes.map((p, i) =>
          p.sabores.length ? (
            <p key={i} className={s.lineExtras}>
              {p.label ? <strong>{p.label}: </strong> : <span className="visually-hidden">Sabores: </span>}
              {p.sabores.map(flavorName).join(", ")}
            </p>
          ) : null,
        )}
        {chosen.length ? (
          <p className={s.lineExtras}>
            <span className="visually-hidden">Toppings: </span>
            {chosen.map((t) => `${t.nombre} (${toppingPrice(t)})`).join(", ")}
          </p>
        ) : null}
        {line.needsFlavors ? <p className="error-text">{line.potes.length > 1 ? "Faltan los sabores de alguno de los potes. Tocá Cambiar sabores." : "Los sabores que elegiste ya no están. Elegí otros."}</p> : null}

        {flavorsEditable || toppingsEditable ? (
          <div className={s.editRow}>
            {flavorsEditable ? (
              <button type="button" className={s.editBtn} onClick={() => openEditor("sabores")}>
                Cambiar sabores
              </button>
            ) : null}
            {toppingsEditable ? (
              <button type="button" className={s.editBtn} onClick={() => openEditor("toppings")}>
                {chosen.length ? (
                  "Cambiar toppings"
                ) : (
                  <>
                    <Plus size={16} aria-hidden /> Agregar toppings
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
          open={mode !== null}
          onClose={() => setMode(null)}
          title={mode === "toppings" ? `Toppings para ${product.nombre}` : `Sabores de ${product.nombre}`}
          footer={
            <button
              type="button"
              className="btn btn-primary btn-lg btn-block"
              disabled={mode === "sabores" && draft.every((ids) => ids.length === 0)}
              onClick={() => save(draft)}
            >
              {mode === "toppings" ? `Listo · ${formatPrice(draftUnit)} c/u` : "Listo"}
            </button>
          }
        >
          {mode === "sabores" ? (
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
          {mode === "toppings" ? (
            <ToppingPicker toppings={toppings} value={draftExtras} onChange={setDraftExtras} name={`toppings-${line.key}`} />
          ) : null}
        </Sheet>
      ) : null}
    </li>
  );
}
