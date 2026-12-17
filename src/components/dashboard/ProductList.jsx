"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { onValue, ref } from "firebase/database";
import { Eye, EyeOff, ListPlus, Pencil, Plus } from "lucide-react";
import Loading from "@/components/Loading";
import ProductImage from "@/components/menu/ProductImage";
import { Price } from "@/components/menu/ProductRow";
import { seedComidas, setComidaFlag } from "@/lib/admin-data";
import { getDb } from "@/lib/firebase";
import { normalizeProducts } from "@/lib/menu-shared";
import { CATEGORIES, isExtra, isFlavor, unitPrice } from "@/lib/site";
import { SEED_PRODUCTS } from "@/lib/seed";
import { useDashboard } from "./DashboardShell";
import VisitStats from "./VisitStats";
import s from "./dashboard.module.css";

export default function ProductList() {
  const { local } = useDashboard();
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");
  const [seeding, setSeeding] = useState(false);
  const [seedInfo, setSeedInfo] = useState("");

  useEffect(() => {
    return onValue(
      ref(getDb(), `locales/${local}/comidas`),
      (snap) => setProducts(normalizeProducts(snap.val())),
      () => setError("No pudimos leer los productos.")
    );
  }, [local]);

  if (error) return <p className="error-text">{error}</p>;
  if (!products) return <Loading />;

  const names = new Set(products.map((p) => p.nombre.toLowerCase()));
  const missing = SEED_PRODUCTS.filter((p) => !names.has(p.nombre.toLowerCase())).length;

  async function seed() {
    setSeeding(true);
    setSeedInfo("");
    try {
      const n = await seedComidas(local);
      setSeedInfo(n ? `Agregamos ${n} productos. Cargá los precios de los tamaños y toppings para que se vean en la carta.` : "Ya estaba todo cargado.");
    } catch {
      setError("No se pudo cargar la carta base.");
    } finally {
      setSeeding(false);
    }
  }

  const groups = CATEGORIES.map((c) => ({ ...c, items: products.filter((p) => p.categoria === c.id) })).filter((g) => g.items.length);

  return (
    <div className={s.stack}>
      <div className={s.headRow}>
        <h1 className={s.h1}>Productos</h1>
        <Link href={`/dashboard/${local}/agregar`} className="btn btn-primary">
          <Plus size={18} aria-hidden /> Agregar
        </Link>
      </div>

      {missing > 0 ? (
        <div className={s.card}>
          <p>
            <strong>Carta base:</strong> 15 sabores, cucuruchos de 2 y 3 sabores, 1/4, 1/2 y 1 kg, y toppings. Faltan {missing}.
          </p>
          <p className="hint">Solo agrega lo que no tengas (compara por nombre). Los precios los cargás vos después.</p>
          <button type="button" className="btn btn-primary" onClick={seed} disabled={seeding}>
            <ListPlus size={18} aria-hidden /> {seeding ? "Cargando..." : "Cargar carta base"}
          </button>
        </div>
      ) : null}
      {seedInfo ? (
        <p className={s.ok} role="status">
          {seedInfo}
        </p>
      ) : null}

      {products.length === 0 ? (
        <div className={s.card}>
          <p>Todavía no cargaste productos.</p>
          <p className="hint">Empezá por los sabores y después cargá cucuruchos, 1/4, 1/2 y 1 kg.</p>
        </div>
      ) : (
        groups.map((g) => (
          <section key={g.id} aria-labelledby={`dh-${g.id}`}>
            <h2 id={`dh-${g.id}`} className={s.h2}>
              {g.label} <small>({g.items.length})</small>
            </h2>
            <ul className={s.plist}>
              {g.items.map((p) => (
                <li key={p.id} className={`${s.pitem} ${p.oculto ? s.pitemHidden : ""}`}>
                  <ProductImage src={p.imagen} alt="" width={160} className={s.pimg} />
                  <div className={s.pinfo}>
                    <p className={s.pname}>{p.nombre}</p>
                    <div className={s.pmeta}>
                      {isFlavor(p) ? null : <Price product={p} />}
                      {p.oferta ? <span className={s.tag}>Oferta</span> : null}
                      {p.oculto ? <span className={s.tagMuted}>Oculto</span> : null}
                      {!isExtra(p) && unitPrice(p) <= 0 ? <span className={s.tag}>Sin precio: no se ve en la carta</span> : null}
                    </div>
                  </div>
                  <div className={s.pactions}>
                    <button
                      type="button"
                      className={s.iconAction}
                      onClick={() => setComidaFlag(local, p.id, { oculto: !p.oculto }).catch(() => setError("No se pudo actualizar."))}
                      aria-label={p.oculto ? `Mostrar ${p.nombre}` : `Ocultar ${p.nombre}`}
                      title={p.oculto ? "Mostrar en la carta" : "Ocultar de la carta"}
                    >
                      {p.oculto ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
                    </button>
                    <Link href={`/dashboard/${local}/editar/${p.id}`} className={s.iconAction} aria-label={`Editar ${p.nombre}`}>
                      <Pencil size={20} aria-hidden />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      <VisitStats local={local} />
    </div>
  );
}
