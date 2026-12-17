import { OG_SIZE, ProductCard, SiteCard, brandImages, ogJpeg, productImageData } from "@/lib/og";
import { getProduct } from "@/lib/menu";
import { SITE_NAME, flavorsHint, formatPrice, unitPrice } from "@/lib/site";

export const alt = `Producto de ${SITE_NAME}`;
export const size = OG_SIZE;
export const contentType = "image/jpeg";

export default async function Image({ params }) {
  const { id } = await params;
  const [product, images] = await Promise.all([getProduct(id), brandImages()]);
  if (!product) return ogJpeg(<SiteCard images={images} />);
  const image = await productImageData(product.imagen);
  return ogJpeg(<ProductCard name={product.nombre} price={formatPrice(unitPrice(product))} detail={flavorsHint(product)} image={image} images={images} />);
}
