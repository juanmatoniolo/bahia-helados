"use client";
import { useEffect, useMemo, useState } from "react";
import { groupByCategory } from "@/lib/menu-shared";
import CartBar from "./CartBar";
import CategoryNav from "./CategoryNav";
import FlavorSection from "./FlavorSection";
import HappyBanner, { HappyBar, useHappy } from "./HappyBanner";
import Hero from "./Hero";
import InfoSheet from "./InfoSheet";
import ProductRow from "./ProductRow";
import ProductSheet from "./ProductSheet";
import SiteFooter from "./SiteFooter";
import Spotlight from "./Spotlight";
import VisitTracker from "./VisitTracker";
import s from "./menu.module.css";

export default function MenuApp({ data, spotlightId = null, footer = true }) {
  const { productos, datos, horarios, happy } = data;
  const { sabores, toppings = [] } = data;
  const productGroups = useMemo(() => groupByCategory(productos), [productos]);
  const groups = useMemo(
    () => [
      ...productGroups,
      ...(sabores.length ? [{ id: "sabores", label: "Sabores" }] : []),
    ],
    [sabores, productGroups],
  );
  const spotlight = spotlightId ? productos.find((p) => p.id === spotlightId && !p.oculto) : null;

  const hh = useHappy({ datos, horarios, happy });

  const [selected, setSelected] = useState(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div className={s.page}>
      <Hero datos={datos} horarios={horarios} onInfo={() => setInfoOpen(true)} asTitle={!spotlight} />

      <HappyBanner now={hh} />

      {spotlight ? <Spotlight product={spotlight} onOpen={setSelected} /> : null}

      <div className={s.sticky}>
        <CategoryNav groups={groups} />
        {hh?.active ? <HappyBar now={hh} /> : null}
      </div>

      <main className={s.main} id="carta">
        {sabores.length === 0 && productos.length === 0 ? (
          <div className={s.empty}>
            <p className={s.emptyTitle}>Estamos armando la carta</p>
            <p className="hint">Volvé en un rato o escribinos por WhatsApp.</p>
          </div>
        ) : (
          <>
            {productGroups.map((g) => (
            <section key={g.id} id={`cat-${g.id}`} className={s.section} aria-labelledby={`h-${g.id}`}>
              <div className={s.sectionHead}>
                <h2 id={`h-${g.id}`} className={s.sectionTitle}>
                  {g.label}
                </h2>
              </div>
              <ul className={s.list}>
                {g.items.map((p) => (
                  <ProductRow key={p.id} product={p} onOpen={setSelected} />
                ))}
              </ul>
            </section>
            ))}
            <FlavorSection sabores={sabores} />
          </>
        )}
      </main>

      {footer ? <SiteFooter datos={datos} /> : null}

      <CartBar productos={productos} sabores={sabores} toppings={toppings} />

      <ProductSheet
        product={selected}
        sabores={sabores}
        toppings={toppings}
        onClose={() => setSelected(null)}
        onAdded={(p, qty) => setToast(`Agregaste ${qty > 1 ? `${qty} x ` : ""}${p.nombre}`)}
      />
      <InfoSheet open={infoOpen} onClose={() => setInfoOpen(false)} datos={datos} horarios={horarios} happy={happy} />

      <div className={s.toast} role="status" aria-live="polite" data-show={toast ? "true" : "false"}>
        {toast}
      </div>

      <VisitTracker />
    </div>
  );
}
