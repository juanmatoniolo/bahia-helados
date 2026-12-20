import { OG_SIZE, SiteCard, brandImages, ogJpeg } from "@/lib/og";
import { getLocal } from "@/lib/menu";
import { SHARE_TITLE, SITE_NAME } from "@/lib/site";

export const alt = `${SITE_NAME}: ${SHARE_TITLE}, en el boulevard`;
export const size = OG_SIZE;
export const contentType = "image/jpeg";

export default async function Image() {
  const [{ datos }, images] = await Promise.all([getLocal(), brandImages()]);
  return ogJpeg(<SiteCard images={images} direccion={datos.direccion} />);
}
