import HorariosForm from "@/components/dashboard/HorariosForm";
import s from "@/components/dashboard/dashboard.module.css";

export const metadata = { title: "Horarios" };
// El panel espera la sesión en el navegador: Next no puede prerenderizar esta página para validarla.
export const instant = false;

export default function HorariosPage() {
  return (
    <div className={s.stack}>
      <h1 className={s.h1}>Horarios de atención</h1>
      <HorariosForm />
    </div>
  );
}
