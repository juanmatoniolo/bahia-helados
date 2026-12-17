"use client";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import Stepper from "@/components/ui/Stepper";
import Sheet from "@/components/ui/Sheet";
import FlavorPicker from "@/components/menu/FlavorPicker";
import ProductImage from "@/components/menu/ProductImage";
import ToppingPicker from "@/components/menu/ToppingPicker";
import { removeItem, updateItem } from "@/lib/cart";
import { formatPrice, hasFlavors } from "@/lib/site";
import s from "./checkout.module.css";

export default function CartLine({ line, sabores = [], toppings = [] }) {
  const { product } = line;
  const [nota, setNota] = useState(line.nota || "");
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState([]);
  const [draftExtras, setDraftExtras] = useState([]);
  const notaId = `nota-${line.key}`;
  const flavorsEditable = hasFlavors(product) && sabores.length > 0;
  const toppingsEditable = product.aceptaToppings && toppings.length > 0;
  const editable = flavorsEditable || toppingsEditable;

  function openEditor() {
    setDraft(line.sabores.map((f) => f.id));
    setDraftExtras((line.toppings || []).map((t) => t.id));
    setOpen(true);
  }

  function save() {
    // Cambiar los sabores cambia la key y remonta la línea: primero se cierra la hoja.
    setOpen(false);
    updateItem(line.key, { sabores: draft, toppings: draftExtras });
  }

  return (
    <li className={s.line}>
      <ProductImage src={product.imagen} alt="" width={160} className={s.lineImg} />
      <div className={s.lineBody}>
        <div className={s.lineTop}>
          <h3 className={s.lineName}>{product.nombre}</h3>
          <span className={s.lineTotal}>{formatPrice(line.total)}</span>
        </div>
        <p className={s.lineUnit}>{formatPrice(line.unit)} c/u</p>
        {line.sabores?.length ? (
          <p className={s.lineExtras}>
            <span className="visually-hidden">Sabores: </span>
            {line.sabores.map((f) => f.nombre).join(", ")}
          </p>
        ) : null}
        {line.toppings?.length ? (
          <p className={s.lineExtras}>
            <span className="visually-hidden">Toppings: </span>+ {line.toppings.map((t) => t.nombre).join(", ")}
          </p>
        ) : null}
        {line.needsFlavors ? <p className="error-text">Los sabores que elegiste ya no están. Elegí otros.</p> : null}
        {editable ? (
          <button type="button" className={s.editBtn} onClick={openEditor}>
            {flavorsEditable && toppingsEditable ? "Cambiar sabores y toppings" : flavorsEditable ? "Cambiar sabores" : "Cambiar toppings"}
          </button>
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

      {editable ? (
        <Sheet
          open={open}
          onClose={() => setOpen(false)}
          title={flavorsEditable ? `Sabores de ${product.nombre}` : `Toppings de ${product.nombre}`}
          footer={
            <button type="button" className="btn btn-primary btn-lg btn-block" disabled={flavorsEditable && draft.length === 0} onClick={save}>
              Listo
            </button>
          }
        >
          {flavorsEditable ? (
            <FlavorPicker product={product} sabores={sabores} value={draft} onChange={setDraft} name={`sabores-${line.key}`} />
          ) : null}
          {toppingsEditable ? (
            <ToppingPicker toppings={toppings} value={draftExtras} onChange={setDraftExtras} name={`toppings-${line.key}`} />
          ) : null}
        </Sheet>
      ) : null}
    </li>
  );
}
