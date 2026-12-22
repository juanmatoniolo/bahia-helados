// Lectura pública de la carta desde Firebase Realtime Database (REST, conexión anónima).
// Cacheado con "use cache": entra en el shell estático y se revalida cada minuto
// o al instante cuando el panel llama a /api/revalidar.
import { cacheLife, cacheTag } from "next/cache";
import { LOCAL, SALSA_CATEGORY, isExtra, isFlavor, isTopping, toppingKind, unitPrice } from "./site";
import { normalizeDatos, normalizeProducts } from "./menu-shared";
import { normalizeHappy, normalizeHorarios } from "@/utils/horarios";

const DB_URL = (process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL || "").replace(/\/+$/, "");

export function localTag(slug = LOCAL) {
  return `local-${slug}`;
}

async function readPath(path) {
  if (!DB_URL) return null;
  try {
    const res = await fetch(`${DB_URL}/${path}.json`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/** Comidas, datos y horarios del local, leídos por separado (cada nodo tiene sus reglas). */
export async function getLocal(slug = LOCAL) {
  "use cache";
  cacheLife("minutes");
  cacheTag(localTag(slug));

  const base = `locales/${encodeURIComponent(slug)}`;
  const [comidas, datos, horarios] = await Promise.all([
    readPath(`${base}/comidas`),
    readPath(`${base}/datos`),
    readPath(`${base}/horarios`),
  ]);
  // Los ocultos (sin stock) y los productos sin precio todavía no salen del servidor.
  const visibles = normalizeProducts(comidas).filter((p) => !p.oculto && (isExtra(p) || unitPrice(p) > 0));
  return {
    // Una promo con un producto borrado no sale: el pedido llegaría incompleto. El panel lo avisa.
    productos: visibles.filter((p) => !isExtra(p) && p.categoria !== "otros" && !p.incompleta),
    sabores: visibles.filter(isFlavor).map(({ id, nombre, descripcion, imagen, categoria }) => ({ id, nombre, descripcion, imagen, categoria })),
    // Salsas (sin cargo) y adicionales (con precio): cada pote lleva como mucho una de cada una.
    toppings: visibles.filter(isTopping).map((t) => ({
      id: t.id,
      nombre: t.nombre,
      descripcion: t.descripcion,
      tipo: toppingKind(t.categoria),
      valor: t.categoria === SALSA_CATEGORY ? 0 : unitPrice(t),
    })),
    datos: normalizeDatos(datos),
    horarios: normalizeHorarios(horarios),
    happy: normalizeHappy(horarios),
  };
}

export async function getProduct(id, slug = LOCAL) {
  const { productos } = await getLocal(slug);
  return productos.find((p) => p.id === id && !p.oculto) || null;
}
