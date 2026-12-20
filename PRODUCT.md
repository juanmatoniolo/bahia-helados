# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Clientes de Bahia Helados en Chajarí, Entre Ríos (Argentina), casi siempre desde el celular. Llegan desde un link compartido en Instagram o WhatsApp, o buscando heladería en Chajarí en Google. Su objetivo: ver la carta y si el local está abierto, elegir y personalizar productos, y mandar el pedido por WhatsApp en menos de un minuto.

Usuario secundario: la dueña o el dueño, que edita sabores, precios, horarios, dirección, alias y redes desde `/dashboard`.

## Product Purpose
Carta online y armador de pedidos de Bahia Helados. Convierte la navegación en un pedido listo para enviar por WhatsApp (productos, sabores elegidos, tamaño, notas, entrega o retiro, forma de pago, total). Éxito: más pedidos completos llegando por WhatsApp, y que el sitio se encuentre en Google y se comparta con una vista previa correcta.

## Positioning
Heladería local en Chajarí con carta propia que el dueño actualiza, con pedidos directo al WhatsApp del local y sin marketplace de por medio.

## Operating Context
- Los pedidos salen por `wa.me` con un mensaje armado; no hay backend de pagos ni de pedidos.
- Entrega a domicilio o retiro en el local. Pago en efectivo (siempre), transferencia (alias mostrado al confirmar) o tarjeta (solo retirando en el local: el delivery no lleva posnet); el dueño marca en el panel cuáles acepta.
- Los horarios son rangos por día editados en el panel; el sitio muestra estado abierto/cerrado.
- El sitio se comparte como link en WhatsApp e Instagram, así que la vista previa (Open Graph) importa.

## Capabilities and Constraints
- Next.js 16 App Router (JavaScript) con Cache Components, CSS Modules + tokens en `globals.css`, Firebase Realtime Database + Auth, Cloudinary para fotos.
- Categorías: Promos, Potes (1/4, 3/4, 1/2, 1 kg y cucuruchos), Tortas heladas, Tortas, Semifrío, Familiar, Bombones, Palitos, Premium y Sabores (al final, separados en agua, crema, sin azúcar, 0% grasa y edición limitada). Los sabores son productos sin precio; los toppings tienen precio y se suman al producto.
- Cada tamaño tiene un máximo de sabores editable en el panel, guardado en `medallones` (reglas compartidas de CardCloude). Los potes, y los cucuruchos con sabores, aceptan toppings.
- Las promos se arman en el panel con productos de la carta y extras en texto; el cliente elige los sabores de cada pote por separado.
- Happy Helado (HH, hora feliz): días y horarios de envío gratis dentro de Chajarí, editables en el panel.
- Dirección real, WhatsApp, alias y redes salen del panel. Nunca hardcodearlos.
- Las fotos de producto son las reales del local (subidas a Cloudinary o links de Google Drive).

## Brand Commitments
- Nombre: "Bahia Helados", con el lema "Delicias Heladas". Logo: `public/logo-bahia.svg`; isotipo: `public/isotipo.svg`.
- Paleta: magenta `#CC1275`, fucsia `#EB067A`, rosa claro `#FAC7C9`.
- Tipografía: Red Hat Display (títulos) y Red Hat Text (cuerpo).
- Voz: español rioplatense con voseo, informal, cálida y directa ("Pedí", "Elegí", "Mirá la carta").

## Evidence on Hand
- Logo, fotos de producto desde la base de datos.
- No inventar testimonios, precios ni tiempos de entrega más allá de lo que tenga la base de datos.

## Product Principles
1. Phone first: cada decisión se evalúa a 360-430px de ancho, con un pulgar.
2. El pedido tiene que llegar completo y correcto a WhatsApp.
3. Los datos del dueño son la fuente de verdad; el sitio nunca contradice el panel.
4. Compartible y encontrable: cada link y cada búsqueda muestra la marca real.
