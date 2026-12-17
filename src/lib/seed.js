// Carta base que el panel carga con un botón ("Cargar carta base").
// Los precios van en 0 a propósito: los productos sin precio no se muestran en la carta hasta que
// el dueño los carga, y los toppings arrancan ocultos para que no salgan "Sin cargo" por error.

const SABORES = [
  "Dulce de leche",
  "Dulce de leche granizado",
  "Súper dulce de leche",
  "Chocolate",
  "Chocolate amargo",
  "Chocolate con almendras",
  "Frutilla a la crema",
  "Frutilla al agua",
  "Limón",
  "Vainilla",
  "Crema americana",
  "Sambayón",
  "Banana split",
  "Tramontana",
  "Menta granizada",
];

const TAMANOS = [
  { nombre: "Cucurucho 2 sabores", categoria: "cucuruchos", maxSabores: 2 },
  { nombre: "Cucurucho 3 sabores", categoria: "cucuruchos", maxSabores: 3 },
  { nombre: "1/4 kg", categoria: "cuarto", maxSabores: 3 },
  { nombre: "1/2 kg", categoria: "medio", maxSabores: 4 },
  { nombre: "1 kg", categoria: "kilo", maxSabores: 4 },
];

const TOPPINGS = [
  "Salsa de chocolate",
  "Salsa de dulce de leche",
  "Salsa de frutilla",
  "Rocklets",
  "Nueces",
  "Crema chantilly",
];

export const SEED_PRODUCTS = [
  ...SABORES.map((nombre) => ({ nombre, categoria: "sabores" })),
  ...TAMANOS.map((t) => ({ ...t, valor: 0 })),
  ...TOPPINGS.map((nombre) => ({ nombre, categoria: "toppings", valor: 0, oculto: true })),
];
