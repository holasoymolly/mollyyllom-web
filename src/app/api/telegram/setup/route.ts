/**
 * Points the student-group bot at this deployment and sets its public texts.
 * POST /api/telegram/setup (curl -X POST). Harmless to call again: it always
 * sets the same thing. Answers with the webhook status, never a secret.
 */
import { BUYERS_KEY, redis } from "@/lib/alumnosBot/store";
import { tg, webhookSecret } from "@/lib/alumnosBot/telegram";

// The apex redirects (308) to www, and webhooks do not follow redirects.
const SITE = "https://www.mollyyllom.com";
const NAME = "Bot de alumnos · Que la IA sude";

export async function POST() {
  if (!process.env.TELEGRAM_BOT_TOKEN) return Response.json({ ok: false, error: "sin TELEGRAM_BOT_TOKEN" });
  const steps: Record<string, string> = {};
  const run = async (name: string, method: string, body: Record<string, unknown>) => {
    try {
      await tg(method, body);
      steps[name] = "ok";
    } catch (e) {
      steps[name] = String(e);
    }
  };
  await run("webhook", "setWebhook", {
    url: `${SITE}/api/telegram`,
    secret_token: await webhookSecret(),
    allowed_updates: ["chat_join_request", "message", "callback_query"],
  });
  // Telegram allows very few name changes a day, so only set it when it differs.
  const current = await tg<{ name: string }>("getMyName", {}).catch(() => null);
  if (current?.name === NAME) steps.nombre = "ok";
  else await run("nombre", "setMyName", { name: NAME });
  await run("descripcion_corta", "setMyShortDescription", {
    short_description: "Recibo las solicitudes para entrar al grupo de alumnos de “Que la IA sude”.",
  });
  await run("descripcion", "setMyDescription", {
    description:
      "Soy el bot del curso “Que la IA sude” de Molly Yllom 💜\n\n" +
      "Cuando pides entrar al grupo de alumnos, te pregunto el correo con el que compraste y le aviso a Molly para que te acepte.\n\n" +
      "¿Dudas? hola@mollyyllom.com",
  });
  await run("comandos", "setMyCommands", { commands: [] });

  let info: unknown = null;
  let compradores: number | string = "?";
  try {
    const w = await tg<{ url: string; pending_update_count: number; last_error_message?: string }>("getWebhookInfo", {});
    info = { url: w.url, pendientes: w.pending_update_count, ultimo_error: w.last_error_message ?? null };
  } catch (e) {
    info = String(e);
  }
  try {
    compradores = await redis<number>("SCARD", BUYERS_KEY);
  } catch (e) {
    compradores = String(e);
  }
  return Response.json({
    ok: true,
    pasos: steps,
    webhook: info,
    compradores,
    grupo: process.env.TELEGRAM_GROUP_ID ? "ok" : "falta TELEGRAM_GROUP_ID",
    admin: process.env.TELEGRAM_ADMIN_ID ? "ok" : "falta TELEGRAM_ADMIN_ID (manda /id al bot)",
  });
}
