"use client";
import { useEffect, useRef, useState } from "react";
import { cldUrl, isCloudinary } from "@/lib/cloudinary-url";
import s from "./menu.module.css";

/** <img> lazy con loader y fallback de marca. Si es Cloudinary pide una versión redimensionada. */
export default function ProductImage({ src, alt, width = 480, className = "", eager = false, ratio = "1 / 1" }) {
  const img = useRef(null);
  const [loadedUrl, setLoadedUrl] = useState("");
  const [failedUrl, setFailedUrl] = useState("");
  const url = src && isCloudinary(src) ? cldUrl(src, `f_auto,q_auto,c_fill,w_${width}`) : src;

  // La foto puede terminar de cargar antes de que React se hidrate y entonces no llega onLoad.
  useEffect(() => {
    const el = img.current;
    if (!el?.complete) return;
    if (el.naturalWidth > 0) setLoadedUrl(url);
    else setFailedUrl(url);
  }, [url]);

  if (!url || failedUrl === url) {
    return (
      <div className={`${s.imgFallback} ${className}`} style={{ aspectRatio: ratio }} {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}>
        <img src="/isotipo.svg" alt="" width={60} height={57} loading="lazy" />
      </div>
    );
  }
  return (
    <span className={`${s.imgFrame} ${className}`} style={{ aspectRatio: ratio }}>
      {/* Queda debajo de la foto: se tapa solo apenas el navegador empieza a pintarla. */}
      {loadedUrl !== url ? (
        <span className={s.imgLoader} aria-hidden>
          <span className={s.imgSpinner} />
        </span>
      ) : null}
      <img
        ref={img}
        src={url}
        alt={alt}
        className={s.img}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        decoding="async"
        onLoad={() => setLoadedUrl(url)}
        onError={() => setFailedUrl(url)}
      />
    </span>
  );
}
