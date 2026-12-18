/**
 * Tiny Upstash Redis client over its REST API (no dependency). Used by the
 * student-group bot: buyers are kept as SHA-256 hashes of their email, never
 * the address itself, and pending join requests expire on their own.
 *
 * Env (from the Upstash integration in Vercel): KV_REST_API_URL and
 * KV_REST_API_TOKEN, or UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.
 */
import { createHash } from "node:crypto";

const url = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
const token = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";

export async function redis<T = unknown>(...command: (string | number)[]): Promise<T> {
  const res = await fetch(url(), {
    method: "POST",
    headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  const data = (await res.json()) as { result?: T; error?: string };
  if (!res.ok || data.error) throw new Error(`redis ${command[0]}: ${data.error ?? res.status}`);
  return data.result as T;
}

export const BUYERS_KEY = "alumnos:compradores";

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function emailHash(email: string) {
  return createHash("sha256").update(normalizeEmail(email)).digest("hex");
}

export async function isBuyer(email: string) {
  return (await redis<number>("SISMEMBER", BUYERS_KEY, emailHash(email))) === 1;
}

export type JoinRequest = {
  userId: number;
  userChatId: number;
  name: string;
  username?: string;
  email?: string;
  buyer?: boolean;
  adminMessageId?: number;
  date: number;
};

const reqKey = (userId: number) => `alumnos:solicitud:${userId}`;
const WEEK = 7 * 24 * 60 * 60;

export async function saveRequest(r: JoinRequest) {
  await redis("SET", reqKey(r.userId), JSON.stringify(r), "EX", WEEK);
}

export async function getRequest(userId: number) {
  const raw = await redis<string | null>("GET", reqKey(userId));
  return raw ? (JSON.parse(raw) as JoinRequest) : null;
}

export async function deleteRequest(userId: number) {
  await redis("DEL", reqKey(userId));
}
