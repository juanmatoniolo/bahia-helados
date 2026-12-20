"use client";
import { useEffect, useRef, useState } from "react";
import s from "./menu.module.css";

/** Accesos a cada tipo de sabor. Quedan fijos debajo de las categorías mientras se recorre la pizarra. */
export default function FlavorNav({ types }) {
  const [active, setActive] = useState(types[0]?.id);
  const scroller = useRef(null);
  const ids = types.map((t) => t.id).join(" ");

  // Activo: el último tipo cuyo título ya pasó por debajo de los accesos.
  useEffect(() => {
    const blocks = ids.split(" ").map((id) => document.getElementById(id)).filter(Boolean);
    let frame = 0;
    function update() {
      frame = 0;
      const line = (scroller.current?.getBoundingClientRect().bottom || 0) + 40;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const passed = blocks.filter((b) => b.getBoundingClientRect().top <= line);
      setActive((atEnd ? blocks.at(-1) : passed.at(-1) || blocks[0])?.id);
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [ids]);

  // Mantener el acceso activo a la vista sin mover la página.
  useEffect(() => {
    const box = scroller.current;
    const chip = box?.querySelector(`[href="#${active}"]`);
    if (chip) box.scrollTo({ left: chip.offsetLeft - box.clientWidth / 2 + chip.clientWidth / 2 });
  }, [active]);

  return (
    <nav ref={scroller} className={s.boardNav} aria-label="Tipos de sabores">
      {types.map((t) => (
        <a key={t.id} href={`#${t.id}`} className={`${s.chip} ${active === t.id ? s.chipActive : ""}`} aria-current={active === t.id ? "true" : undefined}>
          {t.short}
        </a>
      ))}
    </nav>
  );
}
