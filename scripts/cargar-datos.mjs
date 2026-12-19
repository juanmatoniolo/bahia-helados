// Carga los horarios de atención y la dirección de Bahia en Firebase.
// Uso (desde la carpeta del proyecto):  node scripts/cargar-datos.mjs
// Pide el email y la contraseña de una cuenta de CardCloude con acceso al local. No se guardan.
import { readFileSync } from "node:fs";
import readline from "node:readline";

const DIRECCION = "Av. 9 de Julio 3877";

const SEMANA = [{ desde: "10:00", hasta: "12:00" }, { desde: "12:00", hasta: "01:00" }];
const FINDE = [{ desde: "10:00", hasta: "12:00" }, { desde: "12:00", hasta: "02:00" }];
const HORARIOS = {
  lunes: { cerrado: false, franjas: SEMANA },
  martes: { cerrado: false, franjas: SEMANA },
  miercoles: { cerrado: false, franjas: SEMANA },
  jueves: { cerrado: false, franjas: SEMANA },
  viernes: { cerrado: false, franjas: FINDE },
  sabado: { cerrado: false, franjas: FINDE },
  domingo: { cerrado: false, franjas: FINDE },
};

function env() {
  const out = {};
  for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}

function ask(question, hidden = false) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      // No mostrar la contraseña mientras se escribe.
      rl._writeToOutput = (s) => rl.output.write(s.includes(question) ? s : "");
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer.trim());
    });
  });
}

const e = env();
const apiKey = e.NEXT_PUBLIC_FIREBASE_API_KEY;
const db = (e.NEXT_PUBLIC_FIREBASE_DATABASE_URL || "").replace(/\/+$/, "");
const local = e.NEXT_PUBLIC_LOCAL_NAME || "bahia-helados";
if (!apiKey || !db) {
  console.error("Faltan NEXT_PUBLIC_FIREBASE_API_KEY o NEXT_PUBLIC_FIREBASE_DATABASE_URL en .env.local");
  process.exit(1);
}

const email = await ask("Email: ");
const password = await ask("Contraseña: ", true);

const login = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ email, password, returnSecureToken: true }),
});
const session = await login.json();
if (!login.ok) {
  console.error("No se pudo entrar:", session?.error?.message || login.status);
  process.exit(1);
}
const auth = `auth=${encodeURIComponent(session.idToken)}`;

// PATCH: conserva el Happy Helado, guardado en el mismo nodo.
const h = await fetch(`${db}/locales/${local}/horarios.json?${auth}`, { method: "PATCH", body: JSON.stringify(HORARIOS) });
console.log(h.ok ? "Horarios cargados." : `Horarios: error ${h.status} ${await h.text()}`);

const d = await fetch(`${db}/locales/${local}/datos.json?${auth}`, { method: "PATCH", body: JSON.stringify({ direccion: DIRECCION }) });
console.log(d.ok ? `Dirección cargada: ${DIRECCION}.` : `Dirección: error ${d.status} ${await d.text()}`);

// Si el servidor de desarrollo está corriendo, actualiza la carta al instante (si no, tarda hasta un minuto).
await fetch("http://localhost:3000/api/revalidar", {
  method: "POST",
  headers: { "content-type": "application/json", authorization: `Bearer ${session.idToken}` },
  body: JSON.stringify({ local }),
}).catch(() => {});
