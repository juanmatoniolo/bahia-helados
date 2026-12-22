"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import Loading from "@/components/Loading";
import { deleteComida, getComida, getComidas, saveComida } from "@/lib/admin-data";
import { normalizeProducts } from "@/lib/menu-shared";
import { authError } from "@/lib/session";
import { CATEGORIES, CATEGORY_GROUPS, DEFAULT_FLAVORS, MAX_FLAVORS, MIN_FLAVORS, SALSA_CATEGORY, TOPPING_CATEGORY, categoryOf, flavorLimit, isFlavorCategory, parseCombo, toppingsAllowed } from "@/lib/site";
import ComboFields from "./ComboFields";
import { useDashboard } from "./DashboardShell";
import ImageUploader from "./ImageUploader";
import PublishPreview from "./PublishPreview";
import s from "./dashboard.module.css";

const EMPTY = {
  nombre: "",
  descripcion: "",
  categoria: "sabores-crema",
  valor: "",
  oferta: false,
  valorOferta: "",
  imagen: "",
  maxSabores: 0,
  incluye: [],
  extras: "",
  oculto: false,
};

/**
 * Next conserva el estado de la página al navegar (Activity). Tras guardar o borrar se cambia la
 * key al ocultarse, así el formulario y sus hijos vuelven limpios. Un borrador sin guardar se conserva.
 */
export default function ComidaForm({ id = null, preset = null }) {
  const [version, setVersion] = useState(0);
  const finished = useRef(false);
  const visible = useRef(false);

  useLayoutEffect(() => {
    visible.current = true;
    return () => {
      visible.current = false;
      if (finished.current) {
        finished.current = false;
        setVersion((v) => v + 1);
      }
    };
  }, []);

  function onFinished() {
    // Si el guardado termina con la pantalla ya oculta, no va a haber otra limpieza.
    if (visible.current) finished.current = true;
    else setVersion((v) => v + 1);
  }

  return <ComidaEditor key={version} id={id} preset={preset} onFinished={onFinished} />;
}

function ComidaEditor({ id, preset, onFinished }) {
  const { local } = useDashboard();
  const router = useRouter();
  const [form, setForm] = useState(id ? null : { ...EMPTY, ...preset });
  const [original, setOriginal] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  // Productos de la carta para armar promos. Solo se leen si hacen falta.
  const [products, setProducts] = useState(null);
  const isPromo = form?.categoria === "promos";

  useEffect(() => {
    if (!isPromo) return undefined;
    let alive = true;
    getComidas(local)
      .then((c) => alive && setProducts(normalizeProducts(c)))
      .catch((e) => alive && setError(authError(e)));
    return () => {
      alive = false;
    };
  }, [isPromo, local]);

  useEffect(() => {
    if (!id) return;
    let alive = true;
    getComida(local, id)
      .then((c) => {
        if (!alive) return;
        if (!c) {
          setNotFound(true);
          return;
        }
        const categoria = categoryOf(c.categoria, c.nombre);
        const combo = parseCombo(c.ingredientes);
        setForm({
          ...EMPTY,
          ...c,
          categoria,
          maxSabores: flavorLimit(categoria, c.maxSabores ?? c.medallones),
          valor: String(c.valor ?? ""),
          valorOferta: c.valorOferta ? String(c.valorOferta) : "",
          descripcion: c.descripcion || "",
          incluye: combo.incluye,
          extras: combo.extras.join(", "),
        });
        setOriginal(c.imagen || "");
      })
      .catch((e) => alive && setError(authError(e)));
    return () => {
      alive = false;
    };
  }, [id, local]);

  if (notFound) return <p className="hint">Ese producto ya no existe.</p>;
  if (!form) return <Loading />;

  const isSabor = isFlavorCategory(form.categoria);
  const isTopping = form.categoria === TOPPING_CATEGORY;
  // Las salsas no tienen precio, como los sabores: van sin cargo, una por pote.
  const isSalsa = form.categoria === SALSA_CATEGORY;
  const isCombo = isPromo && form.incluye.some((x) => x.id);
  const noun = isSabor ? "sabor" : isSalsa ? "salsa" : isTopping ? "adicional" : "producto";

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const onInput = (k) => (e) => set(k)(e.target.type === "checkbox" ? e.target.checked : e.target.value);
  const numeric = (k) => (e) => set(k)(e.target.value.replace(/\D/g, "").slice(0, 9));

  const offerInvalid = !isSabor && !isTopping && !isSalsa && form.oferta && !(Number(form.valorOferta) > 0 && Number(form.valorOferta) < Number(form.valor));

  async function submit(e) {
    e.preventDefault();
    if (!form.nombre.trim()) return setError("Poné un nombre.");
    if (!isSabor && !isTopping && !isSalsa && !(Number(form.valor) > 0)) return setError("Poné un precio mayor a 0.");
    if (offerInvalid) return setError("El precio de oferta tiene que ser menor al precio normal.");
    if (isPromo && form.incluye.some((x) => !x.id)) return setError("Elegí el producto que falta en la promo o quitalo.");
    if (isPromo && products && form.incluye.some((x) => !products.some((p) => p.id === x.id))) return setError("La promo tiene un producto que ya no existe. Elegí otro o quitalo.");
    if (form.descripcion.length > 400) return setError("La descripción supera los 400 caracteres.");
    setSaving(true);
    setError("");
    try {
      await saveComida(local, id, form, original);
      onFinished();
      router.push(`/dashboard/${local}`);
    } catch (err) {
      setError(authError(err));
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!window.confirm(`¿Borrar "${form.nombre}"? No se puede deshacer.`)) return;
    setSaving(true);
    try {
      await deleteComida(local, id, form.imagen);
      onFinished();
      router.push(`/dashboard/${local}`);
    } catch (err) {
      setError(authError(err));
      setSaving(false);
    }
  }

  return (
    <form className={s.formGrid} onSubmit={submit} noValidate>
      <div className={s.formMain}>
        <h1 className={s.h1}>{id ? `Editar ${noun}` : `${isSalsa ? "Nueva" : "Nuevo"} ${noun}`}</h1>

        <div className={s.row2}>
          <label className="field">
            <span>Nombre</span>
            <input className="input" value={form.nombre} onChange={onInput("nombre")} maxLength={80} required />
          </label>
          <label className="field">
            <span>Categoría</span>
            <select
              className="input"
              value={form.categoria}
              onChange={(e) => {
                const categoria = e.target.value;
                setForm((f) => ({ ...f, categoria, maxSabores: flavorLimit(categoria, null) }));
              }}
            >
              {CATEGORIES.filter((c) => c.id !== "otros" || form.categoria === "otros").map((c) => (
                <option key={c.id} value={c.id}>
                  {c.group ? `${CATEGORY_GROUPS[c.group]}: ${c.label}` : c.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {isPromo ? (
          <section className={s.formSection} aria-labelledby="sec-combo">
            <h2 id="sec-combo" className={s.h2}>
              ¿Qué trae la promo?
            </h2>
            <ComboFields incluye={form.incluye} extras={form.extras} products={products} onIncluye={set("incluye")} onExtras={set("extras")} />
          </section>
        ) : null}

        <section className={s.formSection} aria-labelledby="sec-foto">
          <h2 id="sec-foto" className={s.h2}>
            Foto
          </h2>
          <ImageUploader value={form.imagen} onChange={set("imagen")} local={local} product={form} />
        </section>

        <section className={s.formSection} aria-labelledby="sec-desc">
          <h2 id="sec-desc" className={s.h2}>
            Descripción
          </h2>
          <label className="field">
            <span className="visually-hidden">Descripción</span>
            <textarea
              className="input"
              value={form.descripcion}
              onChange={onInput("descripcion")}
              maxLength={400}
              rows={3}
              placeholder="Ej: con trozos de almendra"
            />
            <span className="hint">{form.descripcion.length}/400</span>
          </label>
        </section>

        <section className={s.formSection} aria-labelledby="sec-precios">
          <h2 id="sec-precios" className={s.h2}>
            {isSabor || isSalsa ? "Disponibilidad" : "Precios"}
          </h2>

          {isSabor ? (
            <p className="hint">Los sabores no llevan precio: el cliente los elige dentro de cada tamaño. Si es de agua, de crema, sin azúcar, 0% grasa o edición limitada se define en Categoría.</p>
          ) : isSalsa ? (
            <p className="hint">Las salsas no llevan precio: el cliente elige una sin cargo para cada cucurucho o pote.</p>
          ) : isTopping ? (
            <label className="field">
              <span>Precio del adicional ($)</span>
              <input className="input" inputMode="numeric" value={form.valor} onChange={numeric("valor")} placeholder="0" />
              <span className="hint">Se suma al precio de cada cucurucho o pote que lo lleve (uno por pote). En 0 sale como “Sin cargo”.</span>
            </label>
          ) : (
            <>
              <label className="field">
                <span>Precio ($)</span>
                <input className="input" inputMode="numeric" value={form.valor} onChange={numeric("valor")} placeholder="0" required />
              </label>

              <div className={s.toggleBox}>
                <label className={s.check}>
                  <input type="checkbox" checked={form.oferta} onChange={onInput("oferta")} />
                  <span>En oferta</span>
                </label>
                {form.oferta ? (
                  <label className="field">
                    <span>Precio de oferta ($)</span>
                    <input
                      className="input"
                      inputMode="numeric"
                      value={form.valorOferta}
                      onChange={numeric("valorOferta")}
                      aria-invalid={offerInvalid ? "true" : undefined}
                    />
                    {offerInvalid ? <span className="error-text">Tiene que ser menor al precio normal.</span> : null}
                  </label>
                ) : null}
              </div>

              {/* En una promo armada, los sabores salen de cada producto que trae. */}
              {isCombo ? null : <label className="field">
                <span>¿Cuántos sabores puede elegir el cliente?</span>
                <select className="input" value={form.maxSabores} onChange={(e) => set("maxSabores")(Number(e.target.value))}>
                  {!DEFAULT_FLAVORS[form.categoria] ? <option value={0}>No lleva sabores</option> : null}
                  {Array.from({ length: MAX_FLAVORS - MIN_FLAVORS + 1 }, (_, i) => i + MIN_FLAVORS).map((n) => (
                    <option key={n} value={n}>
                      {n === 1 ? "Hasta 1 sabor" : `Hasta ${n} sabores`}
                    </option>
                  ))}
                </select>
              </label>}

              {!isCombo && toppingsAllowed(form.categoria, form.maxSabores) ? (
                <p className="hint">En la carta el cliente puede sumarle a cada pote una salsa y un adicional de los que tengas cargados.</p>
              ) : null}
            </>
          )}

          <label className={s.check}>
            <input type="checkbox" checked={form.oculto} onChange={onInput("oculto")} />
            <span>{isSabor || isTopping || isSalsa ? "Sin stock (no se puede elegir)" : "Ocultar de la carta (sin stock)"}</span>
          </label>
        </section>
      </div>

      <aside className={s.formSide}>
        <PublishPreview data={form} products={products} />
      </aside>

      <div className={s.saveBar}>
        {error ? (
          <p className="error-text" role="alert">
            {error}
          </p>
        ) : null}
        <div className={s.saveActions}>
          {id ? (
            <button type="button" className={s.dangerBtn} onClick={onDelete} disabled={saving}>
              <Trash2 size={18} aria-hidden /> Borrar
            </button>
          ) : null}
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving} style={{ flex: 1 }}>
            {saving ? "Guardando..." : id ? "Guardar cambios" : `Publicar ${noun}`}
          </button>
        </div>
      </div>
    </form>
  );
}
