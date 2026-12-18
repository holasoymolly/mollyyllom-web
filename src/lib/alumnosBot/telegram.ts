import { createHash } from "node:crypto";

/**
 * Telegram Bot API helpers for the student-group bot. Env: TELEGRAM_BOT_TOKEN
 * (TELEGRAM_API_BASE only for local tests against a mock).
 */
export async function tg<T = unknown>(method: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${process.env.TELEGRAM_API_BASE || "https://api.telegram.org"}/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const data = (await res.json()) as { ok: boolean; result?: T; description?: string };
  if (!data.ok) throw new Error(`${method}: ${data.description ?? res.status}`);
  return data.result as T;
}

/** Webhook secret derived from the bot token, so there is one secret less to keep. */
export function webhookSecret() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  return token ? createHash("sha256").update(`alumnos-webhook:${token}`).digest("hex") : "";
}

export function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
