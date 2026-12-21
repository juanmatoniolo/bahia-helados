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
        En los días y horarios que actives, la carta muestra el cartel de Happy Helado y el delivery dentro de Chajarí sale
        gratis en el pedido. El resto del tiempo el delivery figura como “Cotizar envío” y el costo se pasa por WhatsApp. Con el
        local cerrado no corre. Antes de que empiece, la carta no lo anuncia.
      </p>
      <HappyForm />
    </div>
  );
}
