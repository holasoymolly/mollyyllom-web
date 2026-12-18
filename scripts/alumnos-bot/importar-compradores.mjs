#!/usr/bin/env node
// Loads the course buyers who paid before the Payhip webhook existed.
// Usage: node scripts/alumnos-bot/importar-compradores.mjs <ventas.csv> [más correos sueltos…]
// Reads the "email" column of Payhip's sales export (Ventas › Exportar), keeps
// only rows of the course (jgu5Z / «Que la IA sude») when a product column
// exists, and adds each email as a SHA-256 hash to the buyers set. Prints
// only counts, never addresses. Env: KV_REST_API_URL and KV_REST_API_TOKEN.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const [file, ...extra] = process.argv.slice(2);
if (!file) throw new Error("Falta el CSV de ventas");
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
if (!url || !token) throw new Error("Faltan KV_REST_API_URL / KV_REST_API_TOKEN");

function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim()));
}

const rows = parseCsv(readFileSync(file, "utf8"));
const head = rows[0].map((h) => h.trim().toLowerCase());
const emailCol = head.findIndex((h) => h.includes("email") || h.includes("correo"));
const productCol = head.findIndex((h) => h.includes("product") || h.includes("producto"));
if (emailCol < 0) throw new Error(`No encuentro la columna de correo. Columnas: ${head.join(" | ")}`);

const course = /jgu5z|que la ia sude/i;
const emails = new Set(extra.map((e) => e.trim().toLowerCase()));
let skipped = 0;
for (const r of rows.slice(1)) {
  if (productCol >= 0 && !course.test(r[productCol] ?? "")) { skipped++; continue; }
  const e = (r[emailCol] ?? "").trim().toLowerCase();
  if (e.includes("@")) emails.add(e);
}
const hashes = [...emails].map((e) => createHash("sha256").update(e).digest("hex"));
if (!hashes.length) { console.log("0 correos del curso; nada que cargar."); process.exit(0); }

const res = await fetch(url, {
  method: "POST",
  headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  body: JSON.stringify(["SADD", "alumnos:compradores", ...hashes]),
});
const data = await res.json();
if (!res.ok || data.error) throw new Error(`Upstash: ${data.error ?? res.status}`);
const total = await (await fetch(url, {
  method: "POST",
  headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  body: JSON.stringify(["SCARD", "alumnos:compradores"]),
})).json();
console.log(`Correos del curso en el CSV: ${hashes.length} (nuevos: ${data.result}; filas de otros productos: ${skipped}). Total en la lista: ${total.result}.`);
