"use client";
import { useRef, useState } from "react";
import Sheet from "@/components/ui/Sheet";
import Stepper from "@/components/ui/Stepper";
import ShareButton from "@/components/ui/ShareButton";
import { addItem } from "@/lib/cart";
import { SITE_NAME, comboText, flavorSlots, flavorsForCart, groupPotes, orderSlots, formatPrice, potesToppings, productPath, toppingsTotal, unitPrice } from "@/lib/site";
import FlavorPicker from "./FlavorPicker";
import MissingFlavors, { focusSlot } from "./MissingFlavors";
import ProductImage from "./ProductImage";
import { Price } from "./ProductRow";
import s from "./menu.module.css";

function ProductForm({ product, sabores, toppings, onAdded }) {
  const withFlavors = flavorSlots(product).length > 0;
  const catalog = withFlavors && sabores.length > 0;
  const withToppings = product.aceptaToppings && toppings.length > 0;
  const potToppings = withToppings ? toppings : [];
  const [qty, setQty] = useState(1);
  const [nota, setNota] = useState("");
  // Una lista de sabores por pote.
  const [picked, setPicked] = useState(() => flavorSlots(product).map(() => []));
  const [openSlot, setOpenSlot] = useState(0);
  // Salsa y adicional de cada pote (ids), en el mismo orden.
  const [extras, setExtras] = useState([]);
  const [error, setError] = useState(false);
  const [asking, setAsking] = useState(false);
  const pickerRef = useRef(null);
  // Si se piden varios potes iguales, cada uno tiene sus sabores.
  const slots = orderSlots(product, qty);
  const perPote = !product.incluye?.length && slots.length > 1;

  // Los adicionales suman por pote: con varios potes iguales, cada uno paga el suyo.
  const adicionales = toppingsTotal(potesToppings(product, extras, potToppings, slots.length));
  const total = perPote ? unitPrice(product) * qty + adicionales : (unitPrice(product) + adicionales) * qty;

  function changeQty(n) {
    setQty(n);
    if (!withFlavors) return;
    const len = orderSlots(product, n).length;
    const next = Array.from({ length: len }, (_, i) => picked[i] || []);
    setPicked(next);
    setExtras((prev) => Array.from({ length: len }, (_, i) => prev[i] || []));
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
    const base = { id: product.id, nota };
    const potExtras = withToppings ? slots.map((_, i) => extras[i] || []) : [];
    if (perPote) {
      // Una línea por combinación de sabores, salsa y adicional: los potes iguales se juntan.
      for (const g of groupPotes(chosen, potExtras)) {
        addItem({ ...base, qty: g.qty, ...flavorsForCart(product, [catalog ? g.ids : []]), extras: [g.extras] });
      }
    } else {
      addItem({ ...base, qty, ...(catalog ? flavorsForCart(product, chosen) : {}), extras: potExtras });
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
            toppings={potToppings}
            extras={extras}
            onExtrasChange={setExtras}
          />
          {error ? (
            <p className="error-text" role="alert">
              Elegí al menos un sabor.
            </p>
          ) : null}
        </div>
      ) : null}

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
