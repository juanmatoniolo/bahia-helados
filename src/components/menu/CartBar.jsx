"use client";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatPrice, hasFlavors, pickFlavors, pickToppings, toppingsTotal, unitPrice } from "@/lib/site";
import s from "./menu.module.css";

/** Totales del carrito con precios del servidor. Ignora productos, sabores y toppings que ya no existen. */
export function priceCart(items, productos, sabores = [], toppings = []) {
  const byId = new Map(productos.filter((p) => !p.oculto).map((p) => [p.id, p]));
  let count = 0;
  let subtotal = 0;
  let incomplete = false;
  const lines = [];
  for (const it of items) {
    const product = byId.get(it.id);
    if (!product) continue;
    const picked = pickFlavors(product, it.sabores, sabores);
    const needsFlavors = hasFlavors(product) && sabores.length > 0 && picked.length === 0;
    const extras = pickToppings(product, it.toppings, toppings);
    const unit = unitPrice(product) + toppingsTotal(extras);
    if (needsFlavors) incomplete = true;
    count += it.qty;
    subtotal += unit * it.qty;
    lines.push({ ...it, sabores: picked, toppings: extras, product, unit, total: unit * it.qty, needsFlavors });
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
