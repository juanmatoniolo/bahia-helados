"use client";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatPrice, pickFlavors, potesToppings, toppingsTotal, unitPrice } from "@/lib/site";
import s from "./menu.module.css";

/** Totales del carrito con precios del servidor. Ignora productos, sabores, salsas y adicionales que ya no existen. */
export function priceCart(items, productos, sabores = [], toppings = []) {
  const byId = new Map(productos.filter((p) => !p.oculto).map((p) => [p.id, p]));
  let count = 0;
  let subtotal = 0;
  let incomplete = false;
  const lines = [];
  for (const it of items) {
    const product = byId.get(it.id);
    if (!product) continue;
    // Cada pote con sus sabores, su salsa y su adicional.
    const sinExtras = pickFlavors(product, it, sabores);
    const extras = potesToppings(product, it.extras, toppings, sinExtras.length);
    const potes = sinExtras.map((p, i) => ({ ...p, ...extras[i] }));
    const needsFlavors = sabores.length > 0 && potes.some((p) => p.sabores.length === 0);
    const unit = unitPrice(product) + toppingsTotal(potes);
    if (needsFlavors) incomplete = true;
    count += it.qty;
    subtotal += unit * it.qty;
    lines.push({ ...it, potes, product, unit, total: unit * it.qty, needsFlavors });
  }
  return { count, subtotal, lines, incomplete };
}

export default function CartBar({ productos, sabores, toppings }) {
  const items = useCart();
  const { count, subtotal } = priceCart(items, productos, sabores, toppings);
  if (count === 0) return null;

  return (
    <div className={s.cartBar}>
      <Link href="/comprar" className={s.cartBtn}>
        <span className={s.cartCount} aria-hidden>
          {count}
        </span>
        <span className={s.cartLabel}>
          <ShoppingBag size={18} aria-hidden />
          Ver pedido
          <span className="visually-hidden">, {count} {count === 1 ? "producto" : "productos"}</span>
        </span>
        <span className={s.cartTotal}>{formatPrice(subtotal)}</span>
      </Link>
    </div>
  );
}
