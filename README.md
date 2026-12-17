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

- Las categorías son Sabores, Cucuruchos, 1/4 kg, 1/2 kg, 1 kg, Toppings y Otros.
- Los sabores son productos de la categoría Sabores, sin precio. Marcarlos sin stock los saca de la carta.
- Cada cucurucho o pote tiene un máximo de sabores (1 a 5), guardado en el campo `medallones`: las reglas de Firebase son las compartidas de CardCloude y no aceptan campos nuevos. No publicar reglas desde este proyecto.
- Cucuruchos, 1/4, 1/2 y 1 kg aceptan toppings (sale de la categoría, no se guarda).
- Los toppings son productos de la categoría Toppings con precio (puede ser 0 = sin cargo). Se eligen dentro del producto y suman su precio.
- Un producto sin precio no se muestra en la carta hasta que se le carga uno.

## Cómo se actualiza la carta

La carta lee Firebase por REST dentro de `"use cache"` (`src/lib/menu.js`, perfil `minutes`, tag `local-<slug>`). Al guardar en el panel, `/api/revalidar` expira el tag y la carta se ve actualizada en el siguiente pedido de página.

## Cargar horarios y dirección por script

`node scripts/cargar-datos.mjs` carga los horarios de atención y la dirección definidos al principio del script. Pide email y contraseña de una cuenta con acceso al local (no se guardan). Lo mismo se puede editar a mano en el panel, en Horarios y Datos.
