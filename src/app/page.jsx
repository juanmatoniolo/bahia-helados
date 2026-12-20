import MenuApp from "@/components/menu/MenuApp";
import { JsonLd, restaurantJsonLd } from "@/lib/jsonld";
import { getLocal } from "@/lib/menu";
import { SITE_NAME, shareDescription } from "@/lib/site";

// Texto de la vista previa al compartir, con la dirección que está cargada en el panel.
export async function generateMetadata() {
  const { datos } = await getLocal();
  const description = shareDescription(datos.direccion);
  return {
    openGraph: { type: "website", locale: "es_AR", url: "/", siteName: SITE_NAME, title: SITE_NAME, description },
    twitter: { card: "summary_large_image", title: SITE_NAME, description },
  };
}

// Carta pública. getLocal() usa "use cache" (cacheLife "minutes" + tag del local),
// así la página entra completa en el shell estático y se actualiza al guardar desde el panel.
export default async function Home() {
  const data = await getLocal();
  return (
    <>
      <JsonLd data={restaurantJsonLd(data)} />
      <MenuApp data={data} />
    </>
  );
}
