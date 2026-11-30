// Crea (o reinicia) un usuario administrador en lp01 con contraseña TEMPORAL.
// En el primer ingreso el panel obliga a cambiarla.
//
// Uso:
//   npm run lp:crear-usuario -- --usuario carito --nombre "Carolina" --email lcarolgc@gmail.com
// Sin argumentos pregunta los datos en la terminal.
import { fileURLToPath } from "node:url";
import { randomInt } from "node:crypto";
import path from "node:path";
import readline from "node:readline/promises";
import { parseArgs } from "node:util";
import dotenv from "dotenv";
import pg from "pg";
import bcrypt from "bcryptjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(raiz, ".env.local"), quiet: true });

const { values: a } = parseArgs({
  options: { usuario: { type: "string" }, nombre: { type: "string" }, email: { type: "string" } },
});

let { usuario, nombre, email } = a;
if (!usuario) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  usuario = await rl.question("Usuario (para el login): ");
  nombre = await rl.question("Nombre visible: ");
  email = await rl.question("Correo (opcional): ");
  rl.close();
}
usuario = usuario.trim().toLowerCase();
nombre = (nombre ?? "").trim() || usuario;
email = (email ?? "").trim().toLowerCase() || null;

if (!/^[a-z0-9._-]{3,40}$/.test(usuario)) throw new Error("Usuario inválido (3–40: letras, números, . _ -)");
if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Correo inválido");

// Contraseña temporal legible (sin caracteres confusos)
const abc = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
const trozo = () => Array.from({ length: 4 }, () => abc[randomInt(abc.length)]).join("");
const temporal = `${trozo()}-${trozo()}-${trozo()}`;
const hash = await bcrypt.hash(temporal, 12);

const cliente = new pg.Client({
  connectionString: process.env.STORAGE_CARITO_POSTGRES_URL_NON_POOLING.replace(/[?&]sslmode=[^&]*/g, ""),
  ssl: { rejectUnauthorized: false },
});
await cliente.connect();
const { rows } = await cliente.query(
  `insert into public.lp01 (usuario, nombre, email, password_hash, debe_cambiar_clave)
   values ($1,$2,$3,$4,true)
   on conflict (usuario) do update set password_hash = excluded.password_hash, nombre = excluded.nombre,
     email = excluded.email, debe_cambiar_clave = true, intentos_fallidos = 0, bloqueado_hasta = null,
     activo = true, updated_at = now()
   returning (xmax = 0) as creado`,
  [usuario, nombre, email, hash],
);
await cliente.end();

console.log(`${rows[0].creado ? "Usuario creado" : "Usuario reiniciado"}: ${usuario}${email ? ` (${email})` : ""}`);
console.log(`Contraseña temporal: ${temporal}`);
console.log("En el primer ingreso se pedirá cambiarla.");
