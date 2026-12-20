"use client";
import { useRef, useState } from "react";
import Sheet from "@/components/ui/Sheet";
import Stepper from "@/components/ui/Stepper";
import ShareButton from "@/components/ui/ShareButton";
import { addItem } from "@/lib/cart";
import { SITE_NAME, comboText, flavorSlots, flavorsForCart, formatPrice, pickToppings, productPath, toppingsTotal, unitPrice } from "@/lib/site";
import FlavorPicker from "./FlavorPicker";
import MissingFlavors, { focusSlot } from "./MissingFlavors";
import ProductImage from "./ProductImage";
import { Price } from "./ProductRow";
import ToppingPicker from "./ToppingPicker";
import s from "./menu.module.css";

function ProductForm({ product, sabores, toppings, onAdded }) {
  const slots = flavorSlots(product);
  const withFlavors = slots.length > 0;
  const catalog = withFlavors && sabores.length > 0;
  const withToppings = product.aceptaToppings && toppings.length > 0;
  const [qty, setQty] = useState(1);
  const [nota, setNota] = useState("");
  // Una lista de sabores por pote.
  const [picked, setPicked] = useState(() => slots.map(() => []));
  const [openSlot, setOpenSlot] = useState(0);
  const [extras, setExtras] = useState([]);
  const [error, setError] = useState(false);
  const [asking, setAsking] = useState(false);
  const pickerRef = useRef(null);

  const total = (unitPrice(product) + toppingsTotal(pickToppings(product, extras, toppings))) * qty;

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
    addItem({ id: product.id, qty, ...(catalog ? flavorsForCart(product, chosen) : {}), toppings: withToppings ? extras : [], nota });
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
        <Stepper value={qty} onChange={setQty} max={20} />
        <button type="button" className="btn btn-primary btn-lg" onClick={() => add(picked)} style={{ flex: 1 }}>
          Agregar {formatPrice(total)}
        </button>
      </div>

      {asking ? (
        <MissingFlavors
          product={product}
          sabores={sabores}
          picked={picked}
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
