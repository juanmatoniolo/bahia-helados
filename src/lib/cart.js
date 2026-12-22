"use client";
// Carrito en localStorage con TTL de 3 h. Solo guarda la selección (id, cantidad, opciones);
// los precios se recalculan siempre con datos del servidor.
import { useSyncExternalStore } from "react";
import { LOCAL, MAX_COMBO_ITEMS, MAX_COMBO_QTY, MAX_FLAVORS, MAX_TOPPINGS } from "./site";

const KEY = `carrito:${LOCAL}`;
const TTL = 3 * 60 * 60 * 1000;
const EMPTY = [];
const listeners = new Set();

let cachedRaw = null;
let cachedItems = EMPTY;

function read() {
  let raw = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return cachedItems;
  }
  if (raw === cachedRaw) return cachedItems;
  cachedRaw = raw;
  try {
    const data = raw ? JSON.parse(raw) : null;
    const fresh = data && Array.isArray(data.items) && Date.now() - Number(data.ts) < TTL;
    cachedItems = fresh ? data.items.filter(validItem) : EMPTY;
  } catch {
    cachedItems = EMPTY;
  }
  return cachedItems;
}

function validItem(it) {
  return it && typeof it.id === "string" && Number.isInteger(it.qty) && it.qty > 0;
}

function write(items) {
  try {
    if (items.length === 0) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, JSON.stringify({ ts: Date.now(), items }));
  } catch {
    // modo privado o almacenamiento lleno: el carrito vive solo en memoria
    cachedRaw = Symbol("mem");
    cachedItems = items;
  }
  listeners.forEach((l) => l());
}

function subscribe(cb) {
  listeners.add(cb);
  const onStorage = (e) => {
    if (e.key === KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Ids sin repetidos. */
function cleanIds(list, max) {
  return Array.isArray(list) ? [...new Set(list.filter((id) => typeof id === "string" && id))].slice(0, max) : [];
}

/** Una lista de ids por pote (sabores de una promo, o salsa y adicional de cada pote). */
function cleanPotes(list, max = MAX_FLAVORS) {
  return Array.isArray(list) ? list.slice(0, MAX_COMBO_ITEMS * MAX_COMBO_QTY).map((ids) => cleanIds(ids, max)) : [];
}

export function lineKey({ id, sabores, potes, extras, nota }) {
  const porPote = cleanPotes(potes).map((ids) => ids.sort().join(","));
  const agregados = cleanPotes(extras, MAX_TOPPINGS).map((ids) => ids.sort().join(","));
  return [
    id,
    cleanIds(sabores, MAX_FLAVORS).sort().join(","),
    agregados.join(";"),
    (nota || "").trim().toLowerCase(),
    ...(porPote.length ? [porPote.join(";")] : []),
  ].join("|");
}

/** `extras`: salsa y adicional de cada pote, en el orden de los potes. */
export function addItem({ id, qty = 1, sabores = [], potes = [], extras = [], nota = "" }) {
  const item = {
    id,
    qty,
    sabores: cleanIds(sabores, MAX_FLAVORS),
    potes: cleanPotes(potes),
    extras: cleanPotes(extras, MAX_TOPPINGS),
    nota: nota.trim().slice(0, 200),
  };
  item.key = lineKey(item);
  const items = read();
  const found = items.find((i) => i.key === item.key);
  const next = found
    ? items.map((i) => (i.key === item.key ? { ...i, qty: Math.min(99, i.qty + qty) } : i))
    : [...items, item];
  write(next);
}

export function updateItem(key, patch) {
  const items = read();
  const next = [];
  for (const i of items) {
    if (i.key !== key) {
      next.push({ ...i });
      continue;
    }
    const updated = { ...i, ...patch };
    updated.key = lineKey(updated);
    if (updated.qty <= 0) continue;
    const dup = next.find((n) => n.key === updated.key);
    if (dup) dup.qty = Math.min(99, dup.qty + updated.qty);
    else next.push(updated);
  }
  write(next);
}

/**
 * Parte una línea en varias en su mismo lugar (`parts`: [{ qty, ...cambios }]), por ejemplo cuando
 * cada pote de una línea de 2 pasa a tener sus propios sabores. Las que quedan iguales se juntan.
 */
export function splitItem(key, parts) {
  const items = read();
  const at = items.findIndex((i) => i.key === key);
  if (at < 0) return;
  const pieces = parts
    .filter((p) => Number.isInteger(p.qty) && p.qty > 0)
    .map((p) => {
      const updated = { ...items[at], ...p };
      updated.key = lineKey(updated);
      return updated;
    });
  const next = [];
  for (const i of [...items.slice(0, at), ...pieces, ...items.slice(at + 1)]) {
    const dup = next.find((n) => n.key === i.key);
    if (dup) dup.qty = Math.min(99, dup.qty + i.qty);
    else next.push({ ...i });
  }
  write(next);
}

export function removeItem(key) {
  write(read().filter((i) => i.key !== key));
}

export function clearCart() {
  write([]);
}

export function cartCount(items) {
  return items.reduce((n, i) => n + i.qty, 0);
}
