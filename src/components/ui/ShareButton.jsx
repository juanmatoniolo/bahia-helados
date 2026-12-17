"use client";
import { Share2 } from "lucide-react";
import { whatsappShareUrl } from "@/lib/site";

/**
 * Dominio público del sitio, tomado del <link rel="canonical"> que arma el servidor con SITE_URL.
 * Así, compartir desde una URL de preview de Vercel (protegida con login, WhatsApp no la puede
 * leer) igual manda el link de producción, que sí muestra la vista previa.
 * En desarrollo el canónico es localhost: ahí se usa el dominio actual.
 */
function shareOrigin() {
  const here = window.location.origin;
  try {
    const canonical = new URL(document.querySelector('link[rel="canonical"]')?.href || here).origin;
    return /\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(canonical) ? here : canonical;
  } catch {
    return here;
  }
}

/**
 * Comparte el link de una página del sitio. En el celular abre el menú nativo de compartir
 * (WhatsApp, Instagram, etc.); donde no existe, abre WhatsApp con el texto y el link.
 */
export default function ShareButton({ title, text, path = "/", label = "Compartir", compact = false, className = "btn btn-ghost" }) {
  async function share(e) {
    e.stopPropagation();
    const url = new URL(path, shareOrigin()).href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }
    window.open(whatsappShareUrl(`${text}\n${url}`), "_blank", "noopener,noreferrer");
  }

  return (
    <button type="button" className={className} onClick={share} aria-label={compact ? `Compartir ${title}` : undefined}>
      <Share2 size={18} aria-hidden="true" />
      {compact ? null : label}
    </button>
  );
}
