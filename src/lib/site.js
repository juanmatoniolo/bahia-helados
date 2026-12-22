// Único punto de configuración del negocio.
// Cambiar de cliente = editar este archivo + tokens de color en globals.css + logo/íconos.
// Los datos que el dueño edita (WhatsApp, dirección, alias, redes, precios, horarios)
// viven en Firebase y NUNCA se escriben acá.

// URL pública: NEXT_PUBLIC_SITE_URL si está cargada (dominio propio); si no, el dominio de
// producción que Vercel expone en el build; en local, localhost. Las imágenes al compartir
// necesitan una URL absoluta real: con localhost WhatsApp no muestra la vista previa.
function resolveSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL || "";
  const vercel = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
  // Si en Vercel quedó cargada la URL de desarrollo (localhost), se ignora: rompería las vistas previas.
  const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(explicit);
  if (explicit && !(isLocal && vercel)) return explicit;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}
export const SITE_URL = resolveSiteUrl().replace(/\/+$/, "");
export const SITE_NAME = "Bahia Helados";
export const SITE_SHORT_NAME = "Bahia";
export const SITE_TAGLINE = "Delicias Heladas";
export const SITE_CITY = "Chajarí";
export const SITE_PROVINCE = "Entre Ríos";
export const SITE_COUNTRY = "AR";
export const SITE_AREA_CODE = "3456"; // característica local, para normalizar teléfonos sin código de área
export const TIMEZONE = "America/Argentina/Buenos_Aires";
export const SITE_DESCRIPTION =
  "Helados en Chajarí. Elegí cucurucho, 1/4, 1/2 o 1 kg, sumá tus sabores y mandá el pedido por WhatsApp.";

// Textos de la vista previa al compartir el link. La dirección se suma desde el panel.
export const SHARE_TITLE = `Helados en ${SITE_CITY}`;
export const SHARE_TAGLINE = "Los mejores sabores";
export const SHARE_PLACE = "Estamos en el boulevard";

export function shareDescription(direccion) {
  return `${SHARE_TITLE}, los mejores sabores. ${SHARE_PLACE}${direccion ? `: ${direccion}` : ""}. Hacé tu pedido por WhatsApp.`;
}

// Colores de marca para manifest, themeColor y OG (la UI usa los tokens de globals.css).
export const BRAND = {
  pink: "#EB067A",
  deep: "#CC1275",
  blush: "#FAC7C9",
  ink: "#3A0A22",
  white: "#FFFFFF",
};

// Slug del local que publica este deploy.
export const LOCAL = process.env.NEXT_PUBLIC_LOCAL_NAME || "bahia-helados";

// Carpeta raíz en Cloudinary: <ROOT>/<slug>
export const CLOUDINARY_ROOT = "CardCloude";

/* ---------------- Categorías ---------------- */

// Sabores, salsas y adicionales no se venden solos: se eligen dentro de cada cucurucho o pote.
// El tipo de sabor se guarda como categoría porque la base no acepta campos nuevos.
// `tag`: se agrega al nombre en el pedido, para no confundir "Chocolate" con "Chocolate (sin azúcar)".
export const FLAVOR_TYPES = [
  { id: "sabores-agua", label: "Sabores de agua", short: "De agua" },
  { id: "sabores-crema", label: "Sabores de crema", short: "De crema" },
  { id: "sabores-sin-azucar", label: "Sabores sin azúcar", short: "Sin azúcar", tag: "sin azúcar" },
  { id: "sabores-sin-grasa", label: "Sabores 0% grasa", short: "0% grasa", tag: "0% grasa" },
  { id: "sabores-limitados", label: "Sabores edición limitada", short: "Edición limitada" },
];
// Adicionales (con precio; antes "Toppings", por eso conservan ese id) y salsas (sin cargo).
export const TOPPING_CATEGORY = "toppings";
export const SALSA_CATEGORY = "salsas";

// Orden de la carta. `group` junta varias categorías bajo un mismo título.
// `items` son los productos habituales: fijan el orden y el panel ofrece cargar los que faltan.
export const CATEGORY_GROUPS = { potes: "Potes" };
export const CATEGORIES = [
  { id: "promos", label: "Promos" },
  { id: "cuarto", label: "1/4 kg", group: "potes", items: ["1/4 kg"] },
  { id: "trescuartos", label: "3/4 kg", group: "potes", items: ["3/4 kg"] },
  { id: "medio", label: "1/2 kg", group: "potes", items: ["1/2 kg"] },
  { id: "kilo", label: "1 kg", group: "potes", items: ["1 kg"] },
  { id: "cucuruchos", label: "Cucuruchos", group: "potes" },
  { id: "tortas-heladas", label: "Tortas heladas" },
  { id: "tortas", label: "Tortas" },
  { id: "semifrio", label: "Semifrío" },
  { id: "familiar", label: "Familiar", items: ["Pote x 3 L", "Pote x 2 L", "Pack vasitos x 12"] },
  { id: "bombones", label: "Bombones" },
  {
    id: "palitos",
    label: "Palitos",
    items: ["Palito agua", "Palito crema", "Palito bombón", "Pack de palitos x 20", "Suizo", "Escocés", "Almendrado"],
  },
  { id: "premium", label: "Premium" },
  // Sin categoría reconocida: no tiene sección en la carta, el panel pide elegirle una.
  { id: "otros", label: "Otros" },
  { id: TOPPING_CATEGORY, label: "Adicionales" },
  { id: SALSA_CATEGORY, label: "Salsas" },
  ...FLAVOR_TYPES,
];

// Cualquier forma en que el dueño pueda escribir la categoría.
export const CATEGORY_ALIASES = {
  "sin azucar": "sabores-sin-azucar",
  "0% grasa": "sabores-sin-grasa",
  "sin grasa": "sabores-sin-grasa",
  "edicion limitada": "sabores-limitados",
  promo: "promos",
  promocion: "promos",
  promociones: "promos",
  "3/4": "trescuartos",
  "3/4kg": "trescuartos",
  "3/4 kilo": "trescuartos",
  "tres cuartos": "trescuartos",
  "torta helada": "tortas-heladas",
  torta: "tortas",
  semifrios: "semifrio",
  familiares: "familiar",
  bombon: "bombones",
  palito: "palitos",
  topping: "toppings",
  extra: "toppings",
  extras: "toppings",
  agregado: "toppings",
  agregados: "toppings",
  adicional: "toppings",
  salsa: "salsas",
  cucurucho: "cucuruchos",
  cono: "cucuruchos",
  conos: "cucuruchos",
  "1/4": "cuarto",
  "1/4kg": "cuarto",
  "1/4 kilo": "cuarto",
  "cuarto kilo": "cuarto",
  "cuarto de kilo": "cuarto",
  "1/2": "medio",
  "1/2kg": "medio",
  "1/2 kilo": "medio",
  "medio kilo": "medio",
  "1": "kilo",
  "1kg": "kilo",
  "1 kilo": "kilo",
  "un kilo": "kilo",
};

export function slugText(raw) {
  return String(raw ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

// Sabores guardados antes de separar agua y crema: se deduce por el nombre hasta que el dueño los edite.
const OLD_FLAVOR_CATEGORIES = ["sabores", "sabor", "gusto", "gustos"];
const WATER_FLAVOR = /\bal agua\b|^limon$/;

/** Normaliza lo que escribe el dueño. Desconocido cae en "otros". `nombre` ubica sabores y tortas viejos. */
export function categoryOf(raw, nombre = "") {
  const s = slugText(raw);
  if (OLD_FLAVOR_CATEGORIES.includes(s)) return WATER_FLAVOR.test(slugText(nombre)) ? "sabores-agua" : "sabores-crema";
  const known = CATEGORIES.find((c) => c.id === s || slugText(c.label) === s);
  if (known && known.id !== "otros") return known.id;
  if (CATEGORY_ALIASES[s]) return CATEGORY_ALIASES[s];
  return /^tortas?\b/.test(slugText(nombre)) ? "tortas" : "otros";
}

export function categoryLabel(id) {
  return CATEGORIES.find((c) => c.id === id)?.label || "Otros";
}

/* ---------------- Sabores ---------------- */

// Cuántos sabores entran en cada tamaño. Es el valor inicial: el dueño lo cambia producto por
// producto en el panel. En la base se guarda en `medallones` (1 a 5): la base es la compartida de
// CardCloude y sus reglas no aceptan campos nuevos en los productos.
// Solo los potes por kilo llevan sabores siempre. El resto (cucuruchos incluidos) puede no llevar: no se guarda nada.
export const MIN_FLAVORS = 1;
export const MAX_FLAVORS = 5;
export const DEFAULT_FLAVORS = { cuarto: 3, medio: 4, trescuartos: 4, kilo: 4 };

export function isFlavorCategory(categoria) {
  return FLAVOR_TYPES.some((t) => t.id === categoria);
}

export function isFlavor(product) {
  return isFlavorCategory(product?.categoria);
}

/** Nombre del sabor en el pedido, con su tipo cuando hace falta distinguirlo. */
export function flavorName(f) {
  const tag = FLAVOR_TYPES.find((t) => t.id === f.categoria)?.tag;
  return tag && !slugText(f.nombre).includes(slugText(tag)) ? `${f.nombre} (${tag})` : f.nombre;
}

/** Sabores separados por tipo (agua, crema, sin azúcar...), sin los tipos vacíos. */
export function flavorsByType(sabores) {
  return FLAVOR_TYPES.map((t) => ({ ...t, items: (sabores || []).filter((f) => f.categoria === t.id) })).filter((t) => t.items.length);
}

/** Salsas y adicionales: lo que se le suma a cada pote. */
export function isToppingCategory(categoria) {
  return categoria === TOPPING_CATEGORY || categoria === SALSA_CATEGORY;
}

export function isTopping(product) {
  return isToppingCategory(product?.categoria);
}

/** Sabores, salsas y adicionales no se venden solos. */
export function isExtra(product) {
  return isFlavor(product) || isTopping(product);
}

/** Máximo de sabores a partir del dato guardado. 0 = el producto no lleva sabores. */
export function flavorLimit(categoria, raw) {
  if (isFlavorCategory(categoria) || isToppingCategory(categoria)) return 0;
  const base = DEFAULT_FLAVORS[categoria];
  const n = Number(raw);
  const valid = Number.isInteger(n) && n >= MIN_FLAVORS && n <= MAX_FLAVORS;
  return valid ? n : base || 0;
}

/* ---------------- Salsas y adicionales ---------------- */

// Cada pote lleva como mucho una salsa (sin cargo) y un adicional (suma su precio).
export const TOPPING_KINDS = [
  { id: "salsa", categoria: SALSA_CATEGORY, label: "Salsa", none: "Sin salsa" },
  { id: "adicional", categoria: TOPPING_CATEGORY, label: "Adicional", none: "Sin adicional" },
];
export const MAX_TOPPINGS = TOPPING_KINDS.length;

export function toppingKind(categoria) {
  return categoria === SALSA_CATEGORY ? "salsa" : "adicional";
}

/**
 * Los potes por kilo, y los cucuruchos y promos que lleven sabores, aceptan salsas y adicionales.
 * Las reglas compartidas no permiten guardar un campo propio, así que sale de la categoría.
 */
export function toppingsAllowed(categoria, maxSabores = 0) {
  return Boolean(DEFAULT_FLAVORS[categoria]) || (["cucuruchos", "promos"].includes(categoria) && maxSabores > 0);
}

/** Salsa y adicional de un pote a partir de sus ids, con los disponibles hoy: { salsa, adicional }. */
export function pickToppings(ids, toppings) {
  const out = { salsa: null, adicional: null };
  if (!Array.isArray(ids)) return out;
  const byId = new Map((toppings || []).map((t) => [t.id, t]));
  for (const id of ids) {
    const t = byId.get(id);
    if (t && !out[t.tipo]) out[t.tipo] = t;
  }
  return out;
}

/** Ids que guarda el carrito para un pote. */
export function toppingIds(picked) {
  return [picked?.salsa?.id, picked?.adicional?.id].filter(Boolean);
}

/** Lo que suman los adicionales de todos los potes (las salsas no tienen cargo). */
export function toppingsTotal(perPote) {
  return (perPote || []).reduce((sum, p) => sum + (Number(p?.adicional?.valor) || 0), 0);
}

/** Salsa y adicional de cada pote, en el mismo orden que los sabores. */
export function potesToppings(product, extras, toppings, count) {
  if (!product?.aceptaToppings) return Array.from({ length: count }, () => pickToppings([], []));
  return Array.from({ length: count }, (_, i) => pickToppings(extras?.[i], toppings));
}

/** "Salsa: chocolate · Adicional: rocklets (+$500)" */
export function toppingsText(p) {
  const parts = [];
  if (p?.salsa) parts.push(`Salsa: ${p.salsa.nombre}`);
  if (p?.adicional) parts.push(`Adicional: ${p.adicional.nombre}${p.adicional.valor > 0 ? ` (+${formatPrice(p.adicional.valor)})` : ""}`);
  return parts.join(" · ");
}

/**
 * Potes a los que el cliente les elige sabores: [{ label, max }]. Un producto común tiene uno solo;
 * una promo armada con productos tiene uno por cada pote que trae.
 */
export function flavorSlots(product) {
  if (product?.incluye?.length) return product.potes;
  const max = Number(product?.maxSabores) || 0;
  return max > 0 ? [{ label: "", max }] : [];
}

/**
 * Potes a elegir en la ficha: si se piden varios del mismo producto (2 potes de 1/4 kg), cada uno
 * lleva sus propios sabores, como en las promos.
 */
export function orderSlots(product, qty = 1) {
  const slots = flavorSlots(product);
  if (product?.incluye?.length || slots.length !== 1 || qty < 2) return slots;
  const name = product.nombre || "Pote";
  return Array.from({ length: qty }, (_, i) => ({ ...slots[0], label: `${name} (${i + 1} de ${qty})` }));
}

/**
 * Junta los potes con los mismos sabores, salsa y adicional: [{ ids, extras, qty }], en el orden en
 * que aparecen. `extras` son los ids de salsa y adicional de cada pote.
 */
export function groupPotes(picked, extras = []) {
  const groups = new Map();
  picked.forEach((ids, i) => {
    const more = extras[i] || [];
    const key = [...ids].sort().join(",") + "|" + [...more].sort().join(",");
    const g = groups.get(key);
    if (g) g.qty += 1;
    else groups.set(key, { ids, extras: more, qty: 1 });
  });
  return [...groups.values()];
}

export function hasFlavors(product) {
  return flavorSlots(product).length > 0;
}

/**
 * Sabores elegidos en cada pote: cruza los ids de la línea del carrito con los sabores disponibles
 * hoy, sin repetir dentro del pote y sin pasar su máximo.
 */
export function pickFlavors(product, item, sabores) {
  const byId = new Map((sabores || []).map((f) => [f.id, f]));
  const ids = product?.incluye?.length ? item.potes : [item.sabores];
  return flavorSlots(product).map((slot, i) => ({
    ...slot,
    sabores: [...new Set(Array.isArray(ids?.[i]) ? ids[i] : [])]
      .map((id) => byId.get(id))
      .filter(Boolean)
      .slice(0, slot.max),
  }));
}

/** Forma en que el carrito guarda los sabores elegidos (una lista de ids por pote). */
export function flavorsForCart(product, picked) {
  return product?.incluye?.length ? { sabores: [], potes: picked } : { sabores: picked[0] || [], potes: [] };
}

export function flavorsHint(product) {
  const slots = flavorSlots(product);
  if (!slots.length) return "";
  if (slots.length > 1) return "Elegís los sabores de cada uno";
  const n = slots[0].max;
  return n === 1 ? "Elegís 1 sabor" : `Elegís hasta ${n} sabores`;
}

/* ---------------- Promos armadas con productos ---------------- */

// Qué trae la promo. Las reglas compartidas no aceptan campos nuevos, así que se guarda en
// `ingredientes` (listas de textos de hasta 40 caracteres), que la heladería no usa para otra cosa:
//   pan:      productos de la carta, "cantidad|id" ("cantidad|id|fijo" = sin elegir sabores)
//   aderezos: lo que no está en la carta, en texto ("1 champagne")
export const MAX_COMBO_ITEMS = 6;
export const MAX_COMBO_QTY = 6;
export const MAX_COMBO_EXTRAS = 6;
export const MAX_COMBO_TEXT = 40;

const listOf = (v) => (v && typeof v === "object" ? Object.values(v) : []).filter((x) => typeof x === "string");

export function parseCombo(raw) {
  const incluye = listOf(raw?.pan)
    .map((x) => x.match(/^([1-9]\d?)\|([^|]+)(\|fijo)?$/))
    .filter(Boolean)
    .slice(0, MAX_COMBO_ITEMS)
    .map((m) => ({ id: m[2], qty: Math.min(MAX_COMBO_QTY, Number(m[1])), fijo: Boolean(m[3]) }));
  return { incluye, extras: cleanComboExtras(listOf(raw?.aderezos)) };
}

/** Acepta una lista o el texto del panel, separado por comas o renglones. */
export function cleanComboExtras(raw) {
  const list = Array.isArray(raw) ? raw : String(raw ?? "").split(/[,\n]/);
  return list.map((x) => x.trim().slice(0, MAX_COMBO_TEXT).trim()).filter(Boolean).slice(0, MAX_COMBO_EXTRAS);
}

/** null = la promo no tiene nada armado y no se guarda el campo. */
export function encodeCombo({ incluye, extras }) {
  const pan = (incluye || [])
    .filter((x) => x.id)
    .slice(0, MAX_COMBO_ITEMS)
    .map((x) => `${x.qty}|${x.id}${x.fijo ? "|fijo" : ""}`);
  const aderezos = cleanComboExtras(extras);
  if (!pan.length && !aderezos.length) return null;
  return { ...(pan.length ? { pan } : {}), ...(aderezos.length ? { aderezos } : {}) };
}

/** Un producto puede ir adentro de una promo si se vende solo. */
export function canGoInCombo(product) {
  return !isExtra(product) && product.categoria !== "promos" && product.categoria !== "otros";
}

/** "2 x 1/2 kg + 1 champagne". Vacío si el producto no es una promo armada. */
export function comboText(product) {
  const items = (product?.incluye || []).map((x) => (x.qty > 1 ? `${x.qty} x ${x.nombre}` : x.nombre));
  return [...items, ...(product?.extras || [])].join(" + ");
}

/* ---------------- Zonas de envío ---------------- */

// Delivery: gratis dentro de la ciudad durante el Happy Helado; el resto del tiempo el envío se cotiza
// por WhatsApp. `happy`: el envío de esa zona es gratis durante el Happy Helado.
export const SHIPPING_ZONES = [{ id: "ciudad", label: `Dentro de ${SITE_CITY}`, field: "costoEnvio", happy: true }];

/** Hay delivery: el local lo tiene activo. */
export function deliveryOpen(datos) {
  return cleanOptions(datos?.opciones).envio;
}

export function shippingZone(id) {
  return SHIPPING_ZONES.find((z) => z.id === id) || SHIPPING_ZONES[0];
}

// Happy Helado (HH): días y horarios con envío gratis, que el dueño carga en el panel.
export const HAPPY_NAME = "Happy Helado";
export const HAPPY_TEXT = `Envío gratis dentro de ${SITE_CITY}`;

/** Costo del envío: 0 en el Happy Helado; si no, null (se cotiza por WhatsApp). */
export function shippingCost(datos, zoneId, happyNow = false) {
  return happyNow && shippingZone(zoneId).happy ? 0 : null;
}

/* ---------------- Medios de pago ---------------- */

// `soloLocal`: no se ofrece con envío (el delivery no lleva posnet).
export const PAYMENT_METHODS = [
  { id: "efectivo", label: "Efectivo" },
  { id: "transferencia", label: "Transferencia" },
  { id: "tarjeta", label: "Tarjeta", soloLocal: true },
];

export function paymentLabel(id) {
  return PAYMENT_METHODS.find((m) => m.id === id)?.label || "Efectivo";
}

/* ---------------- Opciones del local ---------------- */

/** Lo que no está guardado queda activo: los locales existentes no necesitan cambios en la base. */
export function cleanOptions(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  return { envio: r.envio !== false, transferencia: r.transferencia !== false, tarjeta: r.tarjeta !== false };
}

/**
 * Efectivo siempre está disponible, así el pedido nunca queda sin forma de pago.
 * Con `entrega` "envio" deja afuera las que solo se aceptan en el local.
 */
export function paymentMethods(datos, entrega = "retiro") {
  const options = cleanOptions(datos?.opciones);
  return PAYMENT_METHODS.filter((m) => (m.id === "efectivo" || options[m.id]) && !(m.soloLocal && entrega === "envio"));
}

/** "Tarjeta (solo en el local)": para listar las formas de pago fuera del pedido. */
export function paymentText(method) {
  return method.soloLocal ? `${method.label} (solo en el local)` : method.label;
}

/** Corrige lo elegido si el local apagó esa opción (el navegador puede tener guardada una anterior). */
export function allowedBuyer(buyer, datos) {
  const entrega = deliveryOpen(datos) ? buyer.entrega : "retiro";
  return {
    ...buyer,
    entrega,
    zona: shippingZone(buyer.zona).id,
    pago: paymentMethods(datos, entrega).some((m) => m.id === buyer.pago) ? buyer.pago : "efectivo",
  };
}

/* ---------------- Precios ---------------- */

export function hasOffer(p) {
  const v = Number(p?.valor);
  const o = Number(p?.valorOferta);
  return Boolean(p?.oferta) && o > 0 && o < v;
}

export function unitPrice(p) {
  return hasOffer(p) ? Number(p.valorOferta) : Number(p?.valor) || 0;
}

const ARS = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

export function formatPrice(n) {
  return ARS.format(Math.round(Number(n) || 0));
}

/** null/"" = "A cotizar", 0 = "Gratis". */
export function envioLabel(costo) {
  if (costo === null || costo === undefined || costo === "") return "A cotizar";
  const n = Number(costo);
  if (!Number.isFinite(n)) return "A cotizar";
  return n === 0 ? "Gratis" : formatPrice(n);
}

/* ---------------- WhatsApp y links ---------------- */

/**
 * Normaliza un teléfono argentino al formato de wa.me: 54 9 <área> <número>.
 * Acepta "03456 15-123456", "+54 9 3456 123456", "3456123456", "15123456", etc.
 */
export function waNumber(raw) {
  let d = String(raw ?? "").replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("54")) {
    d = d.slice(2);
    if (d.startsWith("9")) d = d.slice(1);
  }
  if (d.startsWith("0")) d = d.slice(1);
  // número local sin característica
  if (d.length === 8 && d.startsWith("15")) d = d.slice(2);
  if (d.length <= 7) d = SITE_AREA_CODE + d;
  // área + 15 + número (12 dígitos): sacar el 15
  if (d.length === 12) {
    for (const i of [4, 3, 2]) {
      if (d.slice(i, i + 2) === "15") {
        d = d.slice(0, i) + d.slice(i + 2);
        break;
      }
    }
  }
  return `549${d}`;
}

export function whatsappOrderUrl(phone, text) {
  return `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`;
}

export function whatsappShareUrl(text) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function productPath(id) {
  return `/producto/${encodeURIComponent(id)}`;
}

export function productUrl(id) {
  return `${SITE_URL}${productPath(id)}`;
}

function handleFrom(raw, hosts) {
  let s = String(raw ?? "").trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) {
    try {
      const u = new URL(s);
      if (hosts.some((h) => u.hostname.endsWith(h))) return u.pathname.split("/").filter(Boolean)[0] || "";
      return "";
    } catch {
      return "";
    }
  }
  s = s.replace(/^@/, "").split(/[/?#\s]/)[0];
  return s;
}

export function instagramUrl(raw) {
  const h = handleFrom(raw, ["instagram.com"]);
  return h ? `https://www.instagram.com/${encodeURIComponent(h)}/` : "";
}

export function facebookUrl(raw) {
  const h = handleFrom(raw, ["facebook.com", "fb.com"]);
  return h ? `https://www.facebook.com/${encodeURIComponent(h)}` : "";
}

/** Agrega ciudad y provincia si faltan. */
export function fullAddress(dir) {
  const s = String(dir ?? "").trim();
  if (!s) return "";
  return slugText(s).includes(slugText(SITE_CITY)) ? s : `${s}, ${SITE_CITY}, ${SITE_PROVINCE}`;
}

/** Google Maps con "Cómo llegar" abierto: el destino es el local y el origen, la ubicación del cliente. */
export function directionsUrl(dir) {
  const a = fullAddress(dir);
  return a ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(a)}` : "";
}

export function mapsUrl(dir) {
  const a = fullAddress(dir);
  return a ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a)}` : "";
}
