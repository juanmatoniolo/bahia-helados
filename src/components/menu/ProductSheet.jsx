"use client";
import { useRef, useState } from "react";
import Sheet from "@/components/ui/Sheet";
import Stepper from "@/components/ui/Stepper";
import ShareButton from "@/components/ui/ShareButton";
import { addItem } from "@/lib/cart";
import { SITE_NAME, comboText, flavorSlots, flavorsForCart, orderSlots, formatPrice, pickToppings, productPath, toppingsTotal, unitPrice } from "@/lib/site";
import FlavorPicker from "./FlavorPicker";
import MissingFlavors, { focusSlot } from "./MissingFlavors";
import ProductImage from "./ProductImage";
import { Price } from "./ProductRow";
import ToppingPicker from "./ToppingPicker";
import s from "./menu.module.css";

function ProductForm({ product, sabores, toppings, onAdded }) {
  const withFlavors = flavorSlots(product).length > 0;
  const catalog = withFlavors && sabores.length > 0;
  const withToppings = product.aceptaToppings && toppings.length > 0;
  const [qty, setQty] = useState(1);
  const [nota, setNota] = useState("");
  // Una lista de sabores por pote.
  const [picked, setPicked] = useState(() => flavorSlots(product).map(() => []));
  const [openSlot, setOpenSlot] = useState(0);
  const [extras, setExtras] = useState([]);
  const [error, setError] = useState(false);
  const [asking, setAsking] = useState(false);
  const pickerRef = useRef(null);
  // Si se piden varios potes iguales, cada uno tiene sus sabores.
  const slots = orderSlots(product, qty);
  const perPote = !product.incluye?.length && slots.length > 1;

  const total = (unitPrice(product) + toppingsTotal(pickToppings(product, extras, toppings))) * qty;

  function changeQty(n) {
    setQty(n);
    if (!withFlavors) return;
    const len = orderSlots(product, n).length;
    const next = Array.from({ length: len }, (_, i) => picked[i] || []);
    setPicked(next);
    if (len > 1) setOpenSlot(Math.max(0, next.findIndex((ids) => ids.length === 0)));
    else setOpenSlot(0);
    setError(false);
  }

  function add(chosen) {
    if (catalog && chosen.some((ids) => ids.length === 0)) {
      if (slots.length > 1) {
        setAsking(true);
      } else {
        setError(true);
        pickerRef.current?.querySelector('input[type="checkbox"]')?.focus();
      }
      return;
    }
    const base = { id: product.id, toppings: withToppings ? extras : [], nota };
    if (catalog && perPote) {
      // Una línea por combinación de sabores: los potes con los mismos sabores se juntan.
      const groups = new Map();
      for (const ids of chosen) {
        const key = [...ids].sort().join(",");
        const g = groups.get(key);
        if (g) g.qty += 1;
        else groups.set(key, { ids, qty: 1 });
      }
      for (const g of groups.values()) addItem({ ...base, qty: g.qty, ...flavorsForCart(product, [g.ids]) });
    } else {
      addItem({ ...base, qty, ...(catalog ? flavorsForCart(product, chosen) : {}) });
    }
    onAdded(qty);
  }

  return (
    <>
      <ProductImage src={product.imagen} alt={product.nombre} width={960} ratio="16 / 10" className={s.sheetImg} eager />
      <div className={s.sheetHead}>
        <p className={s.sheetName} aria-hidden="true">
          {product.nombre}
        </p>
        <Price product={product} big />
      </div>
      {product.descripcion ? <p className={s.sheetDesc}>{product.descripcion}</p> : null}
      {comboText(product) ? <p className={s.sheetDesc}>Trae {comboText(product)}</p> : null}

      {withFlavors ? (
        <div ref={pickerRef} className={s.pickerBox}>
          <FlavorPicker
            product={product}
            sabores={sabores}
            value={picked}
            onChange={(ids) => {
              setPicked(ids);
              setError(false);
            }}
            open={openSlot}
            onOpen={setOpenSlot}
            name="sabores"
            slots={slots}
          />
          {error ? (
            <p className="error-text" role="alert">
              Elegí al menos un sabor.
            </p>
          ) : null}
        </div>
      ) : null}

      {withToppings ? <ToppingPicker toppings={toppings} value={extras} onChange={setExtras} /> : null}

      <label className={`field ${s.notes}`}>
        <span>Aclaraciones</span>
        <textarea
          className="input"
          value={nota}
          maxLength={200}
          onChange={(e) => setNota(e.target.value)}
          placeholder="Ej: con cucharitas"
          rows={2}
        />
      </label>

      <div className={s.addBar}>
        <Stepper value={qty} onChange={changeQty} max={20} />
        <button type="button" className="btn btn-primary btn-lg" onClick={() => add(picked)} style={{ flex: 1 }}>
          Agregar {formatPrice(total)}
        </button>
      </div>

      {asking ? (
        <MissingFlavors
          product={product}
          sabores={sabores}
          picked={picked}
          slots={slots}
          action="agregar"
          onClose={() => setAsking(false)}
          onChoose={(i) => {
            setAsking(false);
            setOpenSlot(i);
            focusSlot(pickerRef.current, i);
          }}
          onRepeat={(all) => {
            setAsking(false);
            add(all);
          }}
        />
      ) : null}

      <div className={s.shareRow}>
        <ShareButton title={product.nombre} text={`Mirá ${product.nombre} en ${SITE_NAME}`} path={productPath(product.id)} />
      </div>
    </>
  );
}

export default function ProductSheet({ product, sabores = [], toppings = [], onClose, onAdded }) {
  return (
    <Sheet open={Boolean(product)} onClose={onClose} title={product?.nombre || "Producto"} hideTitle>
      {product ? (
        <ProductForm
          key={product.id}
          product={product}
          sabores={sabores}
          toppings={toppings}
          onAdded={(qty) => {
            onAdded?.(product, qty);
            onClose();
          }}
        />
      ) : null}
    </Sheet>
  );
}
