"use client";
import { useEffect, useState } from "react";
import { HAPPY_NAME, HAPPY_TEXT, cleanOptions } from "@/lib/site";
import { getHappy } from "@/utils/horarios";
import s from "./menu.module.css";

/** Happy Helado según la hora del local. Solo en el cliente, igual que el estado abierto/cerrado. */
export function useHappy({ datos, horarios, happy }) {
  const [state, setState] = useState(null);
  const { envio } = cleanOptions(datos.opciones);
  useEffect(() => {
    const tick = () => setState(getHappy(happy, horarios));
    tick();
    const t = setInterval(tick, 15_000);
    // El celular frena los timers con la pestaña en segundo plano.
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [horarios, happy]);
  return envio ? state : null;
}

function leftText(min) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  return min % 60 ? `${h} h ${min % 60} min` : `${h} h`;
}

/** Palito helado con "HH". */
function HappyPop() {
  return (
    <svg className={s.happyPop} viewBox="0 0 64 104" aria-hidden>
      <rect x="27" y="70" width="10" height="32" rx="5" fill="#c98a3c" />
      <path d="M6 32a26 26 0 0 1 52 0v36a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8z" fill="#fff" />
      <path d="M6 32a26 26 0 0 1 52 0v18c-4 0-4 6-9 6s-5-8-10-8-5 14-10 14-5-12-10-12-5 6-13 6z" fill="var(--brand)" />
      <text x="32" y="40" textAnchor="middle" fontSize="21" fontWeight="900" fill="#fff" fontFamily="var(--font-display)">
        HH
      </text>
    </svg>
  );
}

/** Aviso fijo debajo de las categorías: aparece cuando el cartel grande ya no está a la vista. */
export function HappyBar({ now }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const banner = document.getElementById("happy");
    if (!banner) return undefined;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting), { rootMargin: "-60px 0px 0px 0px" });
    io.observe(banner);
    return () => io.disconnect();
  }, []);

  return (
    <p className={s.happyBar} data-show={show} aria-hidden>
      <span className={s.happyTag}>HH</span>
      <strong>Hora feliz: envío gratis</strong>
      <span className={s.happyBarTime}>{leftText(now.left)}</span>
    </p>
  );
}

/** `now` sale de useHappy(). */
export default function HappyBanner({ now }) {
  if (!now) return null;

  if (!now.active) {
    return (
      <p className={s.happySoon}>
        <strong>Hoy hay hora feliz: {HAPPY_NAME}</strong> {HAPPY_TEXT} de {now.next.desde} a {now.next.hasta}
      </p>
    );
  }

  return (
    <section id="happy" className={s.happy} aria-label={`Hora feliz: ${HAPPY_NAME}`}>
      <HappyPop />
      <div className={s.happyText}>
        <p className={s.happyTitle}>¡Hora feliz! Es {HAPPY_NAME}</p>
        <p className={s.happyDeal}>{HAPPY_TEXT}</p>
      </div>
      <p className={s.happyTime}>
        Hasta las {now.hasta}. {now.left === 1 ? "Queda" : "Quedan"} {leftText(now.left)}
      </p>
    </section>
  );
}
