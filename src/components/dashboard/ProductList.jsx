"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { onValue, ref } from "firebase/database";
import { Eye, EyeOff, Pencil, Plus } from "lucide-react";
import Loading from "@/components/Loading";
import ProductImage from "@/components/menu/ProductImage";
import { Price } from "@/components/menu/ProductRow";
import { setComidaFlag } from "@/lib/admin-data";
import { getDb } from "@/lib/firebase";
import { missingItems, normalizeProducts } from "@/lib/menu-shared";
import { CATEGORIES, CATEGORY_GROUPS, isExtra, isFlavor, unitPrice } from "@/lib/site";
import { useDashboard } from "./DashboardShell";
import VisitStats from "./VisitStats";
import s from "./dashboard.module.css";

export default function ProductList() {
  const { local } = useDashboard();
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    return onValue(
      ref(getDb(), `locales/${local}/comidas`),
      (snap) => setProducts(normalizeProducts(snap.val())),
      () => setError("No pudimos leer los productos.")
    );
  }, [local]);

  if (error) return <p className="error-text">{error}</p>;
  if (!products) return <Loading />;

  const groups = CATEGORIES.map((c) => {
    const items = products.filter((p) => p.categoria === c.id);
    return { ...c, items, missing: missingItems(c, items) };
  }).filter((g) => g.items.length || g.missing.length);

  return (
    <div className={s.stack}>
      <div className={s.headRow}>
        <h1 className={s.h1}>Productos</h1>
        <Link href={`/dashboard/${local}/agregar`} className="btn btn-primary">
          <Plus size={18} aria-hidden /> Agregar
        </Link>
      </div>

      {products.length === 0 ? (
        <div className={s.card}>
          <p>Todavía no cargaste productos.</p>
          <p className="hint">Empezá por los sabores y después cargá los potes, tortas, palitos y promos.</p>
        </div>
      ) : (
        groups.map((g) => (
          <section key={g.id} aria-labelledby={`dh-${g.id}`}>
            <h2 id={`dh-${g.id}`} className={s.h2}>
              {g.group ? `${CATEGORY_GROUPS[g.group]}: ${g.label}` : g.label} <small>({g.items.length})</small>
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
                      {p.categoria === "otros" ? <span className={s.tag}>Elegile una categoría: no se ve en la carta</span> : null}
                      {p.incompleta ? <span className={s.tag}>Trae un producto borrado: no se ve en la carta</span> : null}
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
            {g.missing.length ? (
              <div className={s.missing}>
                <span className="hint">Falta cargar:</span>
                {g.missing.map((name) => (
                  <Link
                    key={name}
                    href={`/dashboard/${local}/agregar?categoria=${g.id}&nombre=${encodeURIComponent(name)}`}
                    className={s.missingItem}
                  >
                    <Plus size={16} aria-hidden /> {name}
                  </Link>
                ))}
              </div>
            ) : null}
          </section>
        ))
      )}

      <VisitStats local={local} />
    </div>
  );
}
