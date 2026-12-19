"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Download } from "lucide-react";
import s from "./menu.module.css";

const noop = () => () => {};

// Pasos manuales para cuando el navegador no ofrece instalar con un botón.
const STEPS = {
  ios: "Tocá Compartir en el navegador y después “Agregar a inicio”.",
  "mac-safari": "En el menú de Safari elegí Archivo y después “Agregar al Dock”.",
  "inapp-ios": "Desde acá no se puede instalar. Abrí esta página en Safari y volvé a tocar este botón.",
  "inapp-android": "Desde acá no se puede instalar. Abrí esta página en Chrome y volvé a tocar este botón.",
  other: "Abrí el menú del navegador y elegí “Instalar app” o “Agregar a pantalla principal”. Si no aparece, abrí esta página en Chrome o Edge.",
};

// Una clave de STEPS, o "standalone" si ya está abierta como app. null en el servidor.
function platform() {
  if (window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true) return "standalone";
  const ua = navigator.userAgent;
  // El iPad se presenta como Mac: se distingue por la pantalla táctil.
  const ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (/Instagram|FBAN|FBAV|FB_IAB/i.test(ua)) return ios ? "inapp-ios" : "inapp-android";
  if (ios) return "ios";
  if (/Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg|Firefox/.test(ua)) return "mac-safari";
  return "other";
}

/** Oferta discreta de instalar la app en iPhone, Android o PC (sin popup). Registra el service worker. */
export default function InstallApp() {
  const env = useSyncExternalStore(noop, platform, () => null);
  const [prompt, setPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [showSteps, setShowSteps] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      if (process.env.NODE_ENV === "production") {
        navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
      } else {
        // En desarrollo se quita cualquier service worker de una prueba de producción previa.
        navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister())).catch(() => {});
        if ("caches" in window) caches.keys().then((keys) => keys.forEach((k) => caches.delete(k))).catch(() => {});
      }
    }
    const onPrompt = (e) => {
      e.preventDefault();
      setPrompt(e);
      setShowSteps(false);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed || env === null || env === "standalone") return null;

  async function install() {
    if (!prompt) {
      setShowSteps((v) => !v);
      return;
    }
    prompt.prompt();
    await prompt.userChoice.catch(() => null);
    setPrompt(null);
  }

  return (
    <div className={s.install}>
      <button type="button" className={s.installBtn} onClick={install} aria-expanded={prompt ? undefined : showSteps}>
        <Download size={16} aria-hidden /> Instalá la app de Bahia
      </button>
      {showSteps ? <p className="hint">{STEPS[env]}</p> : null}
    </div>
  );
}
