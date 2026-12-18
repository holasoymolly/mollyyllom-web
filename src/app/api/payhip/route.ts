/**
 * Payhip webhook (Settings › Developer › Webhooks): keeps the list of course
 * buyers the Telegram bot checks join requests against. "paid" adds the
 * buyer's email hash, "refunded" removes it. Only the course product counts
 * (PAYHIP_COURSE_PRODUCT_KEY, the permalink of payhip.com/b/<key>).
 *
 * Payhip signs every call with sha256(api key); env PAYHIP_API_KEY.
 */
import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { BUYERS_KEY, emailHash, redis } from "@/lib/alumnosBot/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Item = { product_key?: string; product_permalink?: string; product_id?: string };
type Payload = { type?: string; email?: string; items?: Item[]; signature?: string };

function validSignature(sig: string | undefined) {
  const key = process.env.PAYHIP_API_KEY;
  if (!key || !sig) return false;
  const expected = Buffer.from(createHash("sha256").update(key).digest("hex"));
  const given = Buffer.from(sig);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export async function POST(req: Request) {
  let body: Payload;
  try {
    body = (await req.json()) as Payload;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (!validSignature(body.signature)) return NextResponse.json({ ok: false }, { status: 401 });

  const course = process.env.PAYHIP_COURSE_PRODUCT_KEY || "jgu5Z";
  const isCourse = (body.items ?? []).some(
    (i) => i.product_key === course || i.product_permalink?.endsWith(course),
  );
  if (!isCourse || !body.email) return NextResponse.json({ ok: true, skipped: true });

  if (body.type === "paid") await redis("SADD", BUYERS_KEY, emailHash(body.email));
  else if (body.type === "refunded") await redis("SREM", BUYERS_KEY, emailHash(body.email));

  return NextResponse.json({ ok: true });
}
