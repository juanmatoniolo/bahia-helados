// Normalización de datos de la base. Sin dependencias de runtime: sirve en server, cliente y OG.
import { CATEGORIES, CATEGORY_GROUPS, categoryOf, cleanOptions, flavorLimit, parseCombo, slugText, toppingsAllowed } from "./site";

function str(v, max = 500) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function safeImage(url) {
  const s = str(url, 2000);
  return /^https:\/\//i.test(s) ? s : "";
}

export function normalizeProduct(id, raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const valor = num(r.valor);
  const valorOferta = num(r.valorOferta);
  const categoria = categoryOf(r.categoria, r.nombre);
  // 0 = no lleva sabores. Se guarda en `medallones` (campo de las reglas compartidas de CardCloude).
  const maxSabores = flavorLimit(categoria, r.maxSabores ?? r.medallones);
  const combo = categoria === "promos" ? parseCombo(r.ingredientes) : { incluye: [], extras: [] };
  return {
    id: String(id),
    nombre: str(r.nombre, 80) || "Sin nombre",
    descripcion: str(r.descripcion, 400),
    categoria,
    valor,
    oferta: Boolean(r.oferta) && valorOferta > 0 && valorOferta < valor,
    valorOferta,
    imagen: safeImage(r.imagen),
    maxSabores,
    aceptaToppings: toppingsAllowed(categoria, maxSabores),
    oculto: Boolean(r.oculto),
    // Promos armadas: resolveCombo completa nombres y potes con los productos de la carta.
    ...combo,
    potes: [],
    incompleta: false,
  };
}

/**
 * Completa una promo con los productos que trae. El nombre y el máximo de sabores salen del producto,
 * así un cambio en "1/2 kg" llega solo a la promo. Si uno se borró, la promo queda `incompleta`.
 */
export function resolveCombo(promo, products) {
  if (!promo.incluye.length) return promo;
  // El mismo producto cargado en dos renglones se cuenta junto: "1/2 kg (1 de 2)" y "(2 de 2)".
  const juntos = [];
  for (const x of promo.incluye) {
    const same = juntos.find((y) => y.id === x.id && y.fijo === x.fijo);
    if (same) same.qty += x.qty;
    else juntos.push({ ...x });
  }
  const incluye = juntos.map((x) => {
    const p = products.find((q) => q.id === x.id);
    if (!p) return { ...x, nombre: "Producto borrado", maxSabores: 0, falta: true };
    return { ...x, nombre: productLabel(p, products), maxSabores: x.fijo ? 0 : p.maxSabores };
  });
  const potes = incluye
    .filter((x) => x.maxSabores > 0)
    .flatMap((x) =>
      Array.from({ length: x.qty }, (_, i) => ({ label: x.qty > 1 ? `${x.nombre} (${i + 1} de ${x.qty})` : x.nombre, max: x.maxSabores })),
    );
  return { ...promo, incluye, potes, incompleta: incluye.some((x) => x.falta), aceptaToppings: potes.length > 0 };
}

/** Nombre del producto; con la descripción si hay otro que se llama igual (los "Pote x 3L"). */
export function productLabel(p, products) {
  const repeated = products.some((q) => q.id !== p.id && q.categoria === p.categoria && slugText(q.nombre) === slugText(p.nombre));
  return repeated && p.descripcion ? `${p.nombre} (${p.descripcion})` : p.nombre;
}

const itemKey = (name) => slugText(name).replace(/[^a-z0-9/]/g, "");

/** Lugar del producto entre los habituales de su categoría; los demás van después, por nombre. */
function itemOrder(p) {
  const items = CATEGORIES.find((c) => c.id === p.categoria)?.items || [];
  const i = items.findIndex((name) => itemKey(p.nombre).startsWith(itemKey(name)));
  return i < 0 ? items.length : i;
}

/** Productos habituales de la categoría que todavía no están cargados. */
export function missingItems(category, products) {
  // En los potes por peso alcanza con que haya alguno: el nombre lo elige el dueño.
  if (category.group && products.length) return [];
  return (category.items || []).filter((name) => !products.some((p) => itemKey(p.nombre).startsWith(itemKey(name))));
}

export function normalizeProducts(raw) {
  if (!raw || typeof raw !== "object") return [];
  const order = Object.fromEntries(CATEGORIES.map((c, i) => [c.id, i]));
  const all = Object.entries(raw).map(([id, p]) => normalizeProduct(id, p));
  return all
    .map((p) => resolveCombo(p, all))
    .sort((a, b) => order[a.categoria] - order[b.categoria] || itemOrder(a) - itemOrder(b) || a.nombre.localeCompare(b.nombre, "es"));
}

export function normalizeDatos(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const costoOrNull = (c) => (c === null || c === undefined || c === "" || !Number.isFinite(Number(c)) ? null : num(c));
  const redes = r.redes && typeof r.redes === "object" ? r.redes : {};
  return {
    nombre: str(r.nombre, 80),
    whatsapp: str(r.whatsapp, 30),
    direccion: str(r.direccion, 160),
    alias: str(r.alias, 60),
    costoEnvio: costoOrNull(r.costoEnvio),
    costoEnvioFuera: costoOrNull(r.costoEnvioFuera),
    opciones: cleanOptions(r.opciones),
    redes: { instagram: str(redes.instagram, 120), facebook: str(redes.facebook, 160) },
  };
}

/** Secciones de la carta en el orden de CATEGORIES (los tamaños por kilo y los cucuruchos van juntos en Potes), sin las vacías. */
export function groupByCategory(products) {
  const groups = new Map();
  for (const c of CATEGORIES) {
    const id = c.group || c.id;
    const items = products.filter((p) => p.categoria === c.id && !p.oculto);
    if (!items.length) continue;
    if (!groups.has(id)) groups.set(id, { id, label: CATEGORY_GROUPS[id] || c.label, items: [] });
    groups.get(id).items.push(...items);
  }
  return [...groups.values()];
}
