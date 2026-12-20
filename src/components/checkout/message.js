import { HAPPY_NAME, SITE_NAME, comboText, envioLabel, flavorName, formatPrice, fullAddress, paymentLabel, shippingCost, shippingZone } from "@/lib/site";

/**
 * Mensaje de WhatsApp en texto plano con negritas (*...*).
 * El encoding se hace una sola vez, en whatsappOrderUrl().
 */
export function buildOrderMessage({ datos, lines, subtotal, buyer, happyNow = false }) {
  const envio = buyer.entrega === "envio";
  const costo = envio ? shippingCost(datos, buyer.zona, happyNow) : 0;
  const happyApplied = happyNow && Boolean(shippingZone(buyer.zona).happy);
  const envioPending = envio && costo === null;
  const total = subtotal + (envio && !envioPending ? Number(costo) || 0 : 0);

  const out = [];
  out.push(`*Pedido para ${datos.nombre || SITE_NAME}*`);
  out.push("");
  out.push(`*Cliente:* ${buyer.nombre.trim()}`);
  out.push(`*Entrega:* ${envio ? "Envío a domicilio" : "Retiro en el local"}`);
  if (envio) {
    const fuera = shippingZone(buyer.zona).id === "fuera";
    out.push(`*Zona:* ${shippingZone(buyer.zona).label}`);
    // En la zona de ruta la dirección va tal cual, sin agregarle la ciudad.
    out.push(`*Dirección:* ${fuera ? buyer.direccion.trim() : fullAddress(buyer.direccion.trim())}`);
    if (buyer.referencia.trim()) out.push(`*Referencia:* ${buyer.referencia.trim()}`);
  }
  out.push(`*Pago:* ${paymentLabel(buyer.pago)}`);
  if (buyer.pago === "efectivo" && buyer.pagaCon && Number(buyer.pagaCon) > 0) {
    out.push(`*Paga con:* ${formatPrice(buyer.pagaCon)}`);
  }
  out.push("");
  out.push("*Detalle*");
  for (const l of lines) {
    out.push(`${l.qty} x ${l.product.nombre}: ${formatPrice(l.total)}`);
    const trae = comboText(l.product);
    if (trae) out.push(`   - Trae: ${trae}`);
    for (const pote of l.potes) {
      const names = pote.sabores.map(flavorName);
      if (names.length) out.push(`   - ${pote.label || (names.length === 1 ? "Sabor" : "Sabores")}: ${names.join(", ")}`);
    }
    const extras = (l.toppings || []).map((t) => (t.valor > 0 ? `${t.nombre} (+${formatPrice(t.valor)})` : t.nombre));
    if (extras.length) out.push(`   - ${extras.length === 1 ? "Topping" : "Toppings"}: ${extras.join(", ")}`);
    if (l.nota) out.push(`   - Aclaración: ${l.nota}`);
  }
  out.push("");
  out.push(`*Subtotal:* ${formatPrice(subtotal)}`);
  if (envio) out.push(`*Envío:* ${envioLabel(costo)}${happyApplied ? ` (${HAPPY_NAME})` : ""}`);
  out.push(envioPending ? `*Total sin envío:* ${formatPrice(total)}` : `*Total:* ${formatPrice(total)}`);
  if (buyer.comentario?.trim()) {
    out.push("");
    out.push(`*Comentario:* ${buyer.comentario.trim()}`);
  }
  return { text: out.join("\n"), total, envioPending };
}
