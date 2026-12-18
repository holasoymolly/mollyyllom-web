#!/usr/bin/env node
// Points the bot at the website and sets its public texts.
// Usage: node scripts/alumnos-bot/configurar-bot.mjs https://mollyyllom.com
// Env: TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET. Prints no secrets.
const base = process.argv[2];
if (!base) throw new Error("Falta la URL de la web (https://…)");
const token = process.env.TELEGRAM_BOT_TOKEN;
const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
if (!token || !secret) throw new Error("Faltan TELEGRAM_BOT_TOKEN / TELEGRAM_WEBHOOK_SECRET");

async function call(method, body) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  console.log(`${method}: ${data.ok ? "ok" : data.description}`);
}

await call("setWebhook", {
  url: `${base.replace(/\/$/, "")}/api/telegram`,
  secret_token: secret,
  allowed_updates: ["chat_join_request", "message", "callback_query"],
  drop_pending_updates: true,
});
await call("setMyShortDescription", {
  short_description: "Recibo las solicitudes para entrar al grupo de alumnos de “Que la IA sude”.",
});
await call("setMyDescription", {
  description:
    "Soy el bot del curso “Que la IA sude” de Molly Yllom 💜\n\nCuando pides entrar al grupo de alumnos, te pregunto el correo con el que compraste y le aviso a Molly para que te acepte.\n\n¿Dudas? hola@mollyyllom.com",
});
await call("setMyCommands", { commands: [] });
