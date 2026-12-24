import { EmailMessage } from "cloudflare:email";

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  FORM_LIMIT: RateLimit;
  EXPORT_TOKEN?: string;
  NOTIFY?: SendEmail;
  NOTIFY_FROM?: string;
  NOTIFY_TO?: string;
}

const TERRAINS = ["hills", "coast", "desert", "river"];
const TOPICS = ["hello", "partnership", "property", "press", "privacy"];
const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;
const MAX_BODY = 10_000;

const json = (body: object, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    try {
      if (request.method === "GET" && pathname.startsWith("/api/export/"))
        return await exportCsv(request, env, pathname.slice("/api/export/".length));
      if (pathname !== "/api/subscribe" && pathname !== "/api/contact")
        return json({ error: "Not found" }, 404);
      if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
      return await handleForm(request, env, ctx, pathname);
    } catch (error) {
      console.error(pathname, error);
      return json({ error: "Something slipped on our side. Please try again." }, 500);
    }
  },
} satisfies ExportedHandler<Env>;

async function handleForm(request: Request, env: Env, ctx: ExecutionContext, path: string) {
  // Same-origin JSON only, so other sites can't post on a visitor's behalf.
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) return json({ error: "Forbidden" }, 403);
  if (!request.headers.get("Content-Type")?.includes("application/json"))
    return json({ error: "Expected JSON" }, 415);

  const ip = request.headers.get("CF-Connecting-IP") ?? "local";
  if (!(await env.FORM_LIMIT.limit({ key: ip })).success)
    return json({ error: "That was quick. Give it a minute and try again." }, 429);

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ error: "That message is too long." }, 413);
  let data: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") throw new Error();
    data = parsed as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }
  const text = (key: string, max: number) => {
    const value = data[key];
    return typeof value === "string" ? value.trim().slice(0, max) : "";
  };

  // Honeypot: people never see this field. Bots fill it in and get a polite nothing.
  if (text("website", 200)) return json({ ok: true });

  const email = text("email", 254).toLowerCase();
  if (!EMAIL.test(email)) return json({ error: "That email doesn’t look right. Check it?" }, 400);

  if (path === "/api/subscribe") {
    const terrain = TERRAINS.includes(text("terrain", 20)) ? text("terrain", 20) : null;
    await env.DB.prepare(
      `INSERT INTO subscribers (email, terrain, suggestion) VALUES (?1, ?2, ?3)
       ON CONFLICT (email) DO UPDATE SET
         terrain = COALESCE(excluded.terrain, terrain),
         suggestion = COALESCE(excluded.suggestion, suggestion)`,
    ).bind(email, terrain, text("suggestion", 200) || null).run();
    return json({ ok: true });
  }

  const name = text("name", 100);
  const message = text("message", 4000);
  const topic = TOPICS.includes(text("topic", 20)) ? text("topic", 20) : "hello";
  if (!name) return json({ error: "Tell us your name, so we know who to reply to." }, 400);
  if (message.length < 10) return json({ error: "Say a little more, so we can reply properly." }, 400);
  await env.DB.prepare("INSERT INTO enquiries (name, email, topic, message) VALUES (?, ?, ?, ?)")
    .bind(name, email, topic, message).run();
  // The enquiry is already saved, so a failed notification must not fail the request.
  ctx.waitUntil(notify(env, { name, email, topic, message }).catch((e) => console.error("notify", e)));
  return json({ ok: true });
}

async function notify(env: Env, e: { name: string; email: string; topic: string; message: string }) {
  if (!env.NOTIFY || !env.NOTIFY_FROM || !env.NOTIFY_TO) return;
  const body = `${e.name} <${e.email}>\nTopic: ${e.topic}\n\n${e.message}`;
  const bytes = new TextEncoder().encode(body);
  const base64 = btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join("")).replace(/.{76}/g, "$&\r\n");
  // Only validated values reach the headers: topic is from a list, email matched EMAIL.
  const mime = [
    `From: Offbeat website <${env.NOTIFY_FROM}>`,
    `To: <${env.NOTIFY_TO}>`,
    `Reply-To: <${e.email}>`,
    `Subject: New website enquiry (${e.topic})`,
    `Message-ID: <${crypto.randomUUID()}@offbeatbackpackers.com>`,
    `Date: ${new Date().toUTCString()}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: base64",
    "",
    base64,
  ].join("\r\n");
  await env.NOTIFY.send(new EmailMessage(env.NOTIFY_FROM, env.NOTIFY_TO, mime));
}

async function exportCsv(request: Request, env: Env, table: string) {
  const token = request.headers.get("Authorization")?.replace(/^Bearer /, "") ?? "";
  if (!env.EXPORT_TOKEN || !(await sameSecret(token, env.EXPORT_TOKEN)))
    return json({ error: "Unauthorized" }, 401);
  if (table !== "subscribers" && table !== "enquiries") return json({ error: "Not found" }, 404);
  const { results } = await env.DB.prepare(`SELECT * FROM ${table} ORDER BY id`).all();
  const cell = (value: unknown) => {
    let s = String(value ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // stop spreadsheets running it as a formula
    return `"${s.replaceAll('"', '""')}"`;
  };
  const rows = results.length ? [Object.keys(results[0]), ...results.map((r) => Object.values(r))] : [];
  return new Response(rows.map((r) => r.map(cell).join(",")).join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${table}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

async function sameSecret(a: string, b: string) {
  const hash = (s: string) => crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  const [x, y] = await Promise.all([hash(a), hash(b)]);
  return crypto.subtle.timingSafeEqual(x, y);
}
