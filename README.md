# Bahia Helados: carta online

Carta online de Bahia Helados (Chajarí, Entre Ríos), con pedidos por WhatsApp y panel propio del local. Usa la base de Firebase y la cuenta de Cloudinary compartidas de CardCloude; el local es `locales/bahia-helados`.

Stack: Next.js 16 (App Router, JavaScript, Cache Components), React 19, CSS Modules, Firebase Realtime Database + Auth, Cloudinary.

## Puesta en marcha

1. Copiar `.env.example` a `.env.local` y completar con los valores de CardCloude > Conexión (`NEXT_PUBLIC_LOCAL_NAME=bahia-helados`). El archivo no se sube al repo.
2. `npm install`
3. `npm run dev` y abrir http://localhost:3000

En Vercel cargar las mismas variables (Settings > Environment Variables). `CLOUDINARY_API_KEY` y `CLOUDINARY_API_SECRET` son privadas: solo van en el servidor.

## Login del panel

El panel propio está en `/login` (también hay un link "Panel del local" al pie de la carta). Se entra con una cuenta de CardCloude que tenga acceso a `bahia-helados` (o superadmin). Una cuenta sin acceso deja una solicitud que el administrador aprueba desde CardCloude.

Conviene editar los productos de Bahia desde este panel y no desde el panel central: el central no conoce los toppings ni el máximo de sabores por tamaño.
## Dónde se personaliza

- `src/lib/site.js`: nombre, ciudad, descripción SEO, categorías, WhatsApp.
- `src/app/globals.css`: tokens de color y tipografía.
- `src/app/layout.jsx`: fuentes y `themeColor`.
- `public/`: logo (`logo-bahia.svg`), isotipo (`isotipo.svg`), `logo.png` e íconos en `public/icons/*`.
- `src/assets/`: fuentes y gráficas de compartir (`og`).

## Modelo de la heladería

- El orden de la carta es el de `CATEGORIES` en `src/lib/site.js`: Promos, Potes (1/4, 3/4, 1/2, 1 kg y cucuruchos), Tortas heladas, Tortas, Semifrío, Familiar, Bombones, Palitos, Premium y, al final, Sabores. Las categorías vacías no se muestran. Los toppings no tienen sección: se eligen dentro del producto. Lo que queda sin categoría reconocida ("Otros") no sale en la carta y el panel lo marca.
- Los sabores son productos sin precio de la categoría "Sabores de agua", "Sabores de crema", "Sabores sin azúcar", "Sabores 0% grasa" o "Sabores edición limitada" (`FLAVOR_TYPES`). En el pedido, los sin azúcar y 0% grasa llevan la aclaración al lado del nombre. Los que quedaron con la categoría vieja "Sabores" se clasifican por el nombre ("al agua" y Limón son de agua) hasta que se editen. Marcarlos sin stock los saca de la carta.
- Cada pote por kilo tiene un máximo de sabores (1 a 5; los cucuruchos y el resto pueden no llevar), guardado en el campo `medallones`: las reglas de Firebase son las compartidas de CardCloude y no aceptan campos nuevos. No publicar reglas desde este proyecto.
- Una promo se puede armar con productos de la carta y textos sueltos ("1 champagne"). Cada pote que trae pide sus propios sabores, con el máximo del producto original. Se guarda en `ingredientes` (`pan`: `cantidad|id`, o `cantidad|id|fijo` si no se eligen sabores; `aderezos`: textos), el único campo libre de las reglas compartidas. Las promos sin armar siguen usando `medallones`. Si se borra un producto que trae una promo, la promo deja de salir en la carta y el panel lo avisa.
- Los potes por kilo, y los cucuruchos y promos con sabores, aceptan toppings (sale de la categoría, no se guarda).
- Los toppings son productos de la categoría Toppings con precio (puede ser 0 = sin cargo). Se eligen dentro del producto y suman su precio.
- Un producto sin precio no se muestra en la carta hasta que se le carga uno.

## Happy Helado (envío gratis)

En el panel, "Envío gratis" define los días y horarios. En ese rato la carta muestra el cartel y un aviso fijo al bajar, y el envío de las zonas con `happy: true` (`SHIPPING_ZONES`, hoy solo dentro de Chajarí) es gratis en el pedido y en el mensaje de WhatsApp. Con el local cerrado no corre. Fuera de ese horario la carta no lo menciona, para que el cliente no espere para pedir.

Se guarda en `locales/<slug>/horarios/happy_<dia>`, con el formato de un día común, porque las reglas compartidas no aceptan campos nuevos en `datos`. Ojo: guardar los horarios desde el panel central de CardCloude reemplaza todo el nodo y borra el Happy Helado; editarlos siempre desde este panel.

## Cómo se actualiza la carta

La carta lee Firebase por REST dentro de `"use cache"` (`src/lib/menu.js`, perfil `minutes`, tag `local-<slug>`). Al guardar en el panel, `/api/revalidar` expira el tag y la carta se ve actualizada en el siguiente pedido de página.

## Cargar horarios y dirección por script

`node scripts/cargar-datos.mjs` carga los horarios de atención y la dirección definidos al principio del script. Pide email y contraseña de una cuenta con acceso al local (no se guardan). Lo mismo se puede editar a mano en el panel, en Horarios y Datos.
