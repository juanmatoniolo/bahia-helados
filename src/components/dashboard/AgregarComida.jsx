"use client";
import { useSearchParams } from "next/navigation";
import { CATEGORIES, flavorLimit } from "@/lib/site";
import ComidaForm from "./ComidaForm";

/** Alta de producto. La lista del panel puede traer la categoría y el nombre ya puestos. */
export default function AgregarComida() {
  const params = useSearchParams();
  const categoria = params.get("categoria");
  const nombre = (params.get("nombre") || "").slice(0, 80);
  const preset = CATEGORIES.some((c) => c.id === categoria) ? { categoria, nombre, maxSabores: flavorLimit(categoria, null) } : null;
  return <ComidaForm key={`${categoria}|${nombre}`} preset={preset} />;
}
