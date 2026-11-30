// Crea (o actualiza la contraseña de) un usuario administrador en lp01.
// Uso: npm run lp:crear-usuario
import { fileURLToPath } from "node:url";
import path from "node:path";
import readline from "node:readline";
import dotenv from "dotenv";
import pg from "pg";
import bcrypt from "bcryptjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(raiz, ".env.local"), quiet: true });

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
const preguntar = (q) => new Promise((r) => rl.question(q, r));
const preguntarOculto = (q) =>
  new Promise((r) => {
    const original = rl._writeToOutput;
    rl._writeToOutput = (s) => (s.includes(q) ? original.call(rl, s) : original.call(rl, "*"));
    rl.question(q, (v) => {
      rl._writeToOutput = original;
      process.stdout.write("\n");
      r(v);
    });
  });

const usuario = (await preguntar("Usuario (para el login): ")).trim().toLowerCase();
const nombre = (await preguntar("Nombre visible: ")).trim() || usuario;
const clave = await preguntarOculto("Contraseña (mín. 10 caracteres): ");
const clave2 = await preguntarOculto("Repite la contraseña: ");
rl.close();

if (!/^[a-z0-9._-]{3,40}$/.test(usuario)) throw new Error("Usuario inválido (3–40: letras, números, . _ -)");
if (clave.length < 10) throw new Error("La contraseña debe tener al menos 10 caracteres");
if (clave !== clave2) throw new Error("Las contraseñas no coinciden");

const hash = await bcrypt.hash(clave, 12);
const cliente = new pg.Client({
  connectionString: process.env.STORAGE_CARITO_POSTGRES_URL_NON_POOLING.replace(/[?&]sslmode=[^&]*/g, ""),
  ssl: { rejectUnauthorized: false },
});
await cliente.connect();
const { rows } = await cliente.query(
  `insert into public.lp01 (usuario, nombre, password_hash) values ($1,$2,$3)
   on conflict (usuario) do update set password_hash = excluded.password_hash, nombre = excluded.nombre,
     intentos_fallidos = 0, bloqueado_hasta = null, activo = true, updated_at = now()
   returning (xmax = 0) as creado`,
  [usuario, nombre, hash],
);
await cliente.end();
console.log(rows[0].creado ? `Usuario "${usuario}" creado.` : `Contraseña de "${usuario}" actualizada.`);
