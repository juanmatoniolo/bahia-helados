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

// `sabores` y `toppings` no se venden solos: se eligen dentro de cada cucurucho o pote.
export const FLAVOR_CATEGORY = "sabores";
export const TOPPING_CATEGORY = "toppings";

export const CATEGORIES = [
  { id: FLAVOR_CATEGORY, label: "Sabores" },
  { id: "cucuruchos", label: "Cucuruchos" },
  { id: "cuarto", label: "1/4 kg" },
  { id: "medio", label: "1/2 kg" },
  { id: "kilo", label: "1 kg" },
  { id: TOPPING_CATEGORY, label: "Toppings" },
  { id: "otros", label: "Otros" },
];

// Cualquier forma en que el dueño pueda escribir la categoría.
export const CATEGORY_ALIASES = {
  sabor: "sabores",
  gusto: "sabores",
  gustos: "sabores",
  topping: "toppings",
  extra: "toppings",
  extras: "toppings",
  agregado: "toppings",
  agregados: "toppings",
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

/** Normaliza lo que escribe el dueño. Desconocido cae en "otros". */
export function categoryOf(raw) {
  const s = slugText(raw);
  const known = CATEGORIES.find((c) => c.id === s || slugText(c.label) === s);
  if (known) return known.id;
  return CATEGORY_ALIASES[s] || "otros";
}

export function categoryLabel(id) {
  return CATEGORIES.find((c) => c.id === id)?.label || "Otros";
}

/* ---------------- Sabores ---------------- */

// Cuántos sabores entran en cada tamaño. Es el valor inicial: el dueño lo cambia producto por
// producto en el panel. En la base se guarda en `medallones` (1 a 5): la base es la compartida de
// CardCloude y sus reglas no aceptan campos nuevos en los productos.
export const MIN_FLAVORS = 1;
export const MAX_FLAVORS = 5;
export const DEFAULT_FLAVORS = { cucuruchos: 2, cuarto: 3, medio: 4, kilo: 4 };

export function isFlavor(product) {
  return product?.categoria === FLAVOR_CATEGORY;
}

export function isTopping(product) {
  return product?.categoria === TOPPING_CATEGORY;
}

/** Sabores y toppings no se venden solos. */
export function isExtra(product) {
  return isFlavor(product) || isTopping(product);
}

/** Máximo de sabores a partir del dato guardado. 0 = el producto no lleva sabores. */
export function flavorLimit(categoria, raw) {
  if (categoria === FLAVOR_CATEGORY || categoria === TOPPING_CATEGORY) return 0;
  const base = DEFAULT_FLAVORS[categoria];
  const n = Number(raw);
  const valid = Number.isInteger(n) && n >= MIN_FLAVORS && n <= MAX_FLAVORS;
  return valid ? n : base || 0;
}

/* ---------------- Toppings ---------------- */

export const MAX_TOPPINGS = 5;

/**
 * Los tamaños con sabores (cucuruchos, 1/4, 1/2, 1 kg) aceptan toppings. Las reglas compartidas no
 * permiten guardar un campo propio, así que sale de la categoría; `raw` queda por si algún día se puede.
 */
export function toppingsAllowed(categoria, raw) {
  if (categoria === FLAVOR_CATEGORY || categoria === TOPPING_CATEGORY) return false;
  if (raw === true || raw === false) return raw;
  return Boolean(DEFAULT_FLAVORS[categoria]);
}

/** Cruza los ids elegidos con los toppings disponibles hoy. */
export function pickToppings(product, ids, toppings) {
  if (!product?.aceptaToppings || !Array.isArray(ids)) return [];
  const byId = new Map((toppings || []).map((t) => [t.id, t]));
  return [...new Set(ids)].map((id) => byId.get(id)).filter(Boolean).slice(0, MAX_TOPPINGS);
}

export function toppingsTotal(list) {
  return (list || []).reduce((sum, t) => sum + (Number(t.valor) || 0), 0);
}

export function hasFlavors(product) {
  return Number(product?.maxSabores) > 0;
}

/** Cruza los ids elegidos con los sabores disponibles hoy, sin repetir y sin pasar el máximo. */
export function pickFlavors(product, ids, sabores) {
  if (!hasFlavors(product) || !Array.isArray(ids)) return [];
  const byId = new Map((sabores || []).map((f) => [f.id, f]));
  return [...new Set(ids)].map((id) => byId.get(id)).filter(Boolean).slice(0, product.maxSabores);
}

export function flavorsHint(product) {
  const n = Number(product?.maxSabores) || 0;
  if (!n) return "";
  return n === 1 ? "Elegís 1 sabor" : `Elegís hasta ${n} sabores`;
}

/* ---------------- Zonas de envío ---------------- */

// Cada zona lee su costo del campo indicado en datos (lo carga el dueño en el panel).
export const SHIPPING_ZONES = [
  { id: "ciudad", label: "Dentro de Chajarí", field: "costoEnvio" },
  { id: "fuera", label: "Fuera de la ciudad (Ruta)", field: "costoEnvioFuera" },
];

export function shippingZone(id) {
  return SHIPPING_ZONES.find((z) => z.id === id) || SHIPPING_ZONES[0];
}

/** Costo de la zona: número, o null si todavía está a confirmar. */
export function shippingCost(datos, zoneId) {
  const costo = datos?.[shippingZone(zoneId).field];
  if (costo === null || costo === undefined || costo === "") return null;
  const n = Number(costo);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/* ---------------- Medios de pago ---------------- */

export const PAYMENT_METHODS = [
  { id: "efectivo", label: "Efectivo" },
  { id: "transferencia", label: "Transferencia" },
  { id: "tarjeta", label: "Tarjeta" },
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

/** Efectivo siempre está disponible, así el pedido nunca queda sin forma de pago. */
export function paymentMethods(datos) {
  const options = cleanOptions(datos?.opciones);
  return PAYMENT_METHODS.filter((m) => m.id === "efectivo" || options[m.id]);
}

/** Corrige lo elegido si el local apagó esa opción (el navegador puede tener guardada una anterior). */
export function allowedBuyer(buyer, datos) {
  const options = cleanOptions(datos?.opciones);
  return {
    ...buyer,
    entrega: options.envio ? buyer.entrega : "retiro",
    pago: paymentMethods(datos).some((m) => m.id === buyer.pago) ? buyer.pago : "efectivo",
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

/** null/"" = "A confirmar", 0 = "Gratis". */
export function envioLabel(costo) {
  if (costo === null || costo === undefined || costo === "") return "A confirmar";
  const n = Number(costo);
  if (!Number.isFinite(n)) return "A confirmar";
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
