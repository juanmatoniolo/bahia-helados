import { HappyForm } from "@/components/dashboard/HorariosForm";
import s from "@/components/dashboard/dashboard.module.css";

export const metadata = { title: "Envío gratis" };
// El panel espera la sesión en el navegador: Next no puede prerenderizar esta página para validarla.
export const instant = false;

export default function HappyPage() {
  return (
    <div className={s.stack}>
      <h1 className={s.h1}>Happy Helado: envío gratis</h1>
      <p>
        El delivery sale solo en los días y horarios que actives acá: la carta muestra el cartel de Happy Helado y el pedido
        ofrece envío gratis dentro de Chajarí. El resto del tiempo el cliente solo puede retirar en el local. Con el local cerrado
        no corre. Antes de que empiece, la carta no lo anuncia.
      </p>
      <HappyForm />
    </div>
  );
}
