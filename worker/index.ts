/**
 * Cloudflare Worker: serves the static site and handles the contact form.
 * POST /api/contact -> validated -> posted to Slack. The webhook URL is a secret
 * (SLACK_WEBHOOK_URL), never shipped to the browser.
 */
interface Env {
  ASSETS: Fetcher;
  SLACK_WEBHOOK_URL: string;
}

const LIMITS = { name: 100, email: 200, subject: 200, message: 500 };
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
// Slack mrkdwn: escape the three control characters
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function contact(request: Request, env: Env) {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!env.SLACK_WEBHOOK_URL) return json({ error: "Not configured" }, 500);

  let data: Record<string, unknown>;
  try {
    data = await request.json();
  } catch {
    return json({ error: "Invalid request" }, 400);
  }
  const field = (k: keyof typeof LIMITS) => String(data[k] ?? "").trim();
  const f = { name: field("name"), email: field("email"), subject: field("subject"), message: field("message") };

  // honeypot: real visitors never see or fill this field
  if (String(data.website ?? "").trim()) return json({ ok: true });
  if (!f.name || !f.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email))
    return json({ error: "Please fill in your name, a valid email and a message." }, 400);
  for (const k of Object.keys(LIMITS) as (keyof typeof LIMITS)[])
    if (f[k].length > LIMITS[k]) return json({ error: `${k} is too long.` }, 400);

  const res = await fetch(env.SLACK_WEBHOOK_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      text: `New portfolio message from ${f.name}`,
      blocks: [
        { type: "header", text: { type: "plain_text", text: "📬 New message from codrammer portfolio" } },
        {
          type: "section",
          fields: [
            { type: "mrkdwn", text: `*Name*\n${esc(f.name)}` },
            { type: "mrkdwn", text: `*Email*\n<mailto:${esc(f.email)}|${esc(f.email)}>` },
          ],
        },
        { type: "section", text: { type: "mrkdwn", text: `*Subject*\n${esc(f.subject || "—")}` } },
        { type: "section", text: { type: "mrkdwn", text: `*Message*\n${esc(f.message)}` } },
      ],
    }),
  });
  if (!res.ok) return json({ error: "Could not send right now." }, 502);
  return json({ ok: true });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") return contact(request, env);
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
