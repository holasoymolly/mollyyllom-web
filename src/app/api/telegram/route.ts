/**
 * Webhook of the student-group bot of «Que la IA sude» (18 Dec 2026).
 *
 * Telegram does not notify admins of join requests, so the bot does:
 * 1. Someone taps the invite link (it asks for admin approval) → the bot asks
 *    them in private for the email they bought with, and tells Molly.
 * 2. Their reply is checked against the Payhip buyers (/api/payhip) and
 *    Molly's message is updated: ✅ in the sales or ⚠️ not found.
 * 3. Molly taps Aprobar or Rechazar; only her Telegram account can.
 *
 * Env: TELEGRAM_BOT_TOKEN (the webhook secret is derived from it),
 * TELEGRAM_GROUP_ID, TELEGRAM_ADMIN_ID (Molly's user id), plus the store's.
 * The bot only needs the admin right "Invite users via link". Setup (webhook,
 * descriptions): POST /api/telegram/setup.
 */
import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { deleteRequest, getRequest, isBuyer, saveRequest, type JoinRequest } from "@/lib/alumnosBot/store";
import { escapeHtml, tg, webhookSecret } from "@/lib/alumnosBot/telegram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type User = { id: number; first_name: string; last_name?: string; username?: string };
type Update = {
  chat_join_request?: { chat: { id: number }; from: User; user_chat_id: number; date: number };
  message?: { chat: { id: number; type: string }; from?: User; text?: string };
  callback_query?: { id: string; from: User; data?: string; message?: { chat: { id: number }; message_id: number } };
};

const EMAIL = /[^\s@<>"“”]+@[^\s@<>"“”]+\.[a-z]{2,}/i;
const env = (k: string) => process.env[k] ?? "";

function validSecret(header: string | null) {
  const secret = webhookSecret();
  if (!secret || !header) return false;
  const a = Buffer.from(secret);
  const b = Buffer.from(header);
  return a.length === b.length && timingSafeEqual(a, b);
}

function adminText(r: JoinRequest, outcome?: string) {
  const who = `<b>${escapeHtml(r.name)}</b>${r.username ? ` (@${escapeHtml(r.username)})` : " (sin usuario)"}`;
  let email = "Correo: todavía no lo escribe.";
  if (r.email) {
    email =
      `Correo: ${escapeHtml(r.email)}\n` +
      (r.buyer
        ? "✅ Está en las ventas de Payhip."
        : "⚠️ No está en las ventas de Payhip. Puede ser transferencia, regalo u otro correo.");
  }
  const head = "🙋 Nueva solicitud para el grupo de alumnos";
  return `${head}\n\n${who}\n${email}${outcome ? `\n\n${outcome}` : ""}`;
}

function buttons(userId: number) {
  return {
    inline_keyboard: [
      [
        { text: "✅ Aprobar", callback_data: `ok:${userId}` },
        { text: "✖️ Rechazar", callback_data: `no:${userId}` },
      ],
    ],
  };
}

async function updateAdminMessage(r: JoinRequest, outcome?: string) {
  if (!r.adminMessageId) return;
  await tg("editMessageText", {
    chat_id: env("TELEGRAM_ADMIN_ID"),
    message_id: r.adminMessageId,
    text: adminText(r, outcome),
    parse_mode: "HTML",
    ...(outcome ? {} : { reply_markup: buttons(r.userId) }),
  });
}

async function onJoinRequest(j: NonNullable<Update["chat_join_request"]>) {
  if (String(j.chat.id) !== env("TELEGRAM_GROUP_ID")) return;
  const r: JoinRequest = {
    userId: j.from.id,
    userChatId: j.user_chat_id,
    name: [j.from.first_name, j.from.last_name].filter(Boolean).join(" "),
    username: j.from.username,
    date: j.date,
  };
  const sent = await tg<{ message_id: number }>("sendMessage", {
    chat_id: env("TELEGRAM_ADMIN_ID"),
    text: adminText(r),
    parse_mode: "HTML",
    reply_markup: buttons(r.userId),
  });
  r.adminMessageId = sent.message_id;
  await saveRequest(r);
  try {
    await tg("sendMessage", {
      chat_id: j.user_chat_id,
      text:
        `Hola, ${j.from.first_name} 💜 Soy el bot del curso “Que la IA sude”.\n\n` +
        "Para dejarte entrar al grupo de alumnos, escríbeme aquí el correo con el que compraste el curso " +
        "(o el que usaste para pagar por transferencia).",
    });
  } catch (e) {
    console.error("join request DM", e);
  }
}

async function onPrivateMessage(m: NonNullable<Update["message"]>) {
  const from = m.from;
  if (!from) return;
  const text = (m.text ?? "").trim();

  if (text === "/id") {
    await tg("sendMessage", { chat_id: m.chat.id, text: `Tu id de Telegram: ${from.id}` });
    return;
  }

  const r = await getRequest(from.id);
  if (!r) {
    await tg("sendMessage", {
      chat_id: m.chat.id,
      text:
        "Hola 💜 Este bot solo atiende las solicitudes para entrar al grupo de alumnos de “Que la IA sude”. " +
        "Si tienes una duda, escríbele a Molly a hola@mollyyllom.com.",
    });
    return;
  }

  const found = text.match(EMAIL)?.[0];
  if (!found) {
    await tg("sendMessage", {
      chat_id: m.chat.id,
      text: "No me llegó un correo. Escríbelo así, solito: nombre@correo.com",
    });
    return;
  }

  r.email = found.toLowerCase();
  r.buyer = await isBuyer(r.email);
  await saveRequest(r);
  await updateAdminMessage(r);
  await tg("sendMessage", {
    chat_id: m.chat.id,
    text: "Gracias. Ya le avisé a Molly: te acepta en cuanto lo vea 💜",
  });
}

async function onCallback(q: NonNullable<Update["callback_query"]>) {
  if (String(q.from.id) !== env("TELEGRAM_ADMIN_ID")) {
    await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Solo Molly puede usar estos botones." });
    return;
  }
  const [action, id] = (q.data ?? "").split(":");
  const userId = Number(id);
  const r = (await getRequest(userId)) ?? ({ userId, userChatId: 0, name: "Solicitud", date: 0 } as JoinRequest);
  if (!r.adminMessageId && q.message) r.adminMessageId = q.message.message_id;

  const approve = action === "ok";
  let outcome: string;
  let done = true;
  try {
    await tg(approve ? "approveChatJoinRequest" : "declineChatJoinRequest", {
      chat_id: env("TELEGRAM_GROUP_ID"),
      user_id: userId,
    });
    outcome = approve ? "✅ Aprobada: ya está en el grupo." : "✖️ Rechazada.";
  } catch (e) {
    const msg = String(e);
    outcome = /HIDE_REQUESTER_MISSING|USER_ALREADY_PARTICIPANT/.test(msg)
      ? "ℹ️ Ya estaba resuelta en Telegram."
      : `⚠️ Telegram no dejó hacerlo: ${escapeHtml(msg)}`;
    done = outcome.startsWith("ℹ️");
  }
  await updateAdminMessage(r, outcome);
  if (done) await deleteRequest(userId);
  await tg("answerCallbackQuery", {
    callback_query_id: q.id,
    text: outcome.replace(/<[^>]+>/g, "").slice(0, 190),
  });
}

export async function POST(req: Request) {
  if (!validSecret(req.headers.get("x-telegram-bot-api-secret-token"))) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const update = (await req.json()) as Update;
  try {
    if (update.chat_join_request) await onJoinRequest(update.chat_join_request);
    else if (update.callback_query) await onCallback(update.callback_query);
    else if (update.message?.chat.type === "private") await onPrivateMessage(update.message);
  } catch (e) {
    // Answer 200 anyway: Telegram would retry the same update forever.
    console.error("telegram webhook", e);
  }
  return NextResponse.json({ ok: true });
}
