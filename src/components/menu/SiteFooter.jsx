import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "@/components/BrandIcons";
import { SITE_NAME, facebookUrl, fullAddress, instagramUrl, directionsUrl, waNumber } from "@/lib/site";
import InstallApp from "./InstallApp";
import s from "./menu.module.css";

// Quien hizo el sitio. No es un dato del local, por eso no sale del panel.
const AUTHOR = { instagram: "juanmatoniolo", whatsapp: "3412275598" };

export default function SiteFooter({ datos }) {
  const ig = instagramUrl(datos.redes.instagram);
  const fb = facebookUrl(datos.redes.facebook);
  const wa = waNumber(datos.whatsapp);
  const name = datos.nombre || SITE_NAME;

  return (
    <footer className={s.footer}>
      <img src="/isotipo.svg" alt="" width={52} height={50} loading="lazy" className={s.footerLogo} />
      <p className={s.footerName}>{name}</p>
      {datos.direccion ? (
        <a className={s.footerLink} href={directionsUrl(datos.direccion)} target="_blank" rel="noopener noreferrer">
          {fullAddress(datos.direccion)}
        </a>
      ) : null}
      <div className={s.footerSocial}>
        {wa.length > 3 ? (
          <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
            <WhatsAppIcon size={22} />
          </a>
        ) : null}
        {ig ? (
          <a href={ig} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
            <InstagramIcon size={22} />
          </a>
        ) : null}
        {fb ? (
          <a href={fb} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
            <FacebookIcon size={22} />
          </a>
        ) : null}
      </div>
      <InstallApp />
      <a className={s.footerLink} href="/login" rel="nofollow">
        Panel del local
      </a>
      <p className={s.credit}>
        Creado por{" "}
        <a href={instagramUrl(AUTHOR.instagram)} target="_blank" rel="noopener noreferrer">
          JuanmaToniolo (@{AUTHOR.instagram})
        </a>
        <span aria-hidden> · </span>
        <a href={`https://wa.me/${waNumber(AUTHOR.whatsapp)}`} target="_blank" rel="noopener noreferrer">
          Consultas: {AUTHOR.whatsapp}
        </a>
      </p>
    </footer>
  );
}
