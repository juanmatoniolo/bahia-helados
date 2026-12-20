// Piezas compartidas de las imágenes Open Graph (next/og). Fuente de marca embebida.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { BRAND, SHARE_PLACE, SHARE_TAGLINE, SHARE_TITLE } from "./site";
import { cldUrl, isCloudinary } from "./cloudinary-url";

export const OG_SIZE = { width: 1200, height: 630 };

const assets = join(process.cwd(), "src/assets/og");
const fontPromise = readFile(join(assets, "RedHatDisplay-800.woff"));
const svgData = (name) => readFile(join(process.cwd(), "public", name), "utf8").then((x) => `data:image/svg+xml;base64,${Buffer.from(x).toString("base64")}`);
// Mismo logo que el encabezado de la carta: "bahia" + "Delicias Heladas", sin el cartel Boulevard.
const logoPromise = svgData("logo-bahia-texto.svg");
// Cartel completo, con "Boulevard": va en la vista previa de la carta.
const cartelPromise = svgData("logo-bahia.svg");
const isoFucsiaPromise = readFile(join(process.cwd(), "public/isotipo.svg"), "utf8").then(
  (x) => `data:image/svg+xml;base64,${Buffer.from(x.replace(/fill="#[0-9A-Fa-f]{6}"/, `fill="${BRAND.pink}"`)).toString("base64")}`
);
const isoPromise = svgData("isotipo.svg");

export async function ogOptions() {
  return {
    ...OG_SIZE,
    fonts: [{ name: "Red Hat Display", data: await fontPromise, style: "normal", weight: 800 }],
  };
}

/** Logo blanco, cartel con Boulevard, isotipo magenta e isotipo fucsia, listos para usar como src. */
export async function brandImages() {
  const [logo, cartel, iso, isoFucsia] = await Promise.all([logoPromise, cartelPromise, isoPromise, isoFucsiaPromise]);
  return { logo, cartel, iso, isoFucsia };
}

/**
 * Renderiza con next/og y convierte a JPEG: un PNG con foto pesa 400 KB o más,
 * y WhatsApp a veces no muestra la vista previa con imágenes pesadas.
 */
export async function ogJpeg(element) {
  const png = Buffer.from(await new ImageResponse(element, await ogOptions()).arrayBuffer());
  const jpg = await sharp(png).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(jpg, {
    headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=3600, stale-while-revalidate=86400" },
  });
}

/** Descarga la foto del producto como data URL (jpeg/png). Si falla, null. */
export async function productImageData(url) {
  "use cache";
  cacheLife("hours");
  if (!url) return null;
  const src = isCloudinary(url) ? cldUrl(url, "f_jpg,q_80,c_fill,w_700,h_630") : url;
  try {
    const res = await fetch(src, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const type = (res.headers.get("content-type") || "").split(";")[0];
    if (!/^image\/(jpeg|png)$/.test(type)) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 4_000_000) return null;
    return `data:${type};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

const frame = { width: "100%", height: "100%", display: "flex", position: "relative", background: BRAND.deep, color: BRAND.white, fontFamily: "Red Hat Display" };

/**
 * Vista previa de la carta. WhatsApp a veces la recorta a un cuadrado central de 630 px:
 * todo lo importante va centrado y entra en ese ancho.
 */
export function SiteCard({ images, direccion = "" }) {
  return (
    <div style={frame}>
      <img src={images.isoFucsia} width={800} height={765} style={{ position: "absolute", right: -130, top: -70 }} alt="" />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%", textAlign: "center" }}>
        <img src={images.cartel} width={420} height={295} alt="" />
        <div style={{ fontSize: 56, lineHeight: 1.1, marginTop: 34 }}>{SHARE_TITLE}</div>
        <div style={{ fontSize: 36, marginTop: 4, color: BRAND.blush }}>{SHARE_TAGLINE}</div>
        <div style={{ fontSize: 34, marginTop: 22 }}>{SHARE_PLACE}</div>
        {direccion ? <div style={{ fontSize: direccion.length > 26 ? 30 : 42, lineHeight: 1.15, maxWidth: 570, justifyContent: "center", display: "flex" }}>{direccion}</div> : null}
      </div>
    </div>
  );
}

export function ProductCard({ name, detail, price, image, images }) {
  return (
    <div style={frame}>
      {image ? (
        <img src={image} width={560} height={630} style={{ objectFit: "cover", width: 560, height: 630 }} alt="" />
      ) : (
        <div style={{ width: 560, height: 630, display: "flex", alignItems: "center", justifyContent: "center", background: BRAND.blush }}>
          <img src={images.iso} width={360} height={344} alt="" />
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "56px 48px 44px 56px" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: name.length > 22 ? 58 : 80, lineHeight: 1.04 }}>{name}</div>
          <div style={{ fontSize: 68, marginTop: 14 }}>{price}</div>
          {detail ? <div style={{ fontSize: 32, marginTop: 12, color: BRAND.blush }}>{detail}</div> : null}
        </div>
        <img src={images.logo} width={280} height={133} alt="" />
      </div>
    </div>
  );
}
