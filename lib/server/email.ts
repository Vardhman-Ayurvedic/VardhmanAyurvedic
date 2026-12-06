type Attachment = { filename: string; content: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export { esc };

export function rowsToHtml(title: string, rows: [string, string | undefined | null][]) {
  const body = rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:6px 12px;color:#5d6a64;vertical-align:top">${esc(k)}</td><td style="padding:6px 12px;color:#1f2a26;white-space:pre-wrap">${esc(String(v))}</td></tr>`)
    .join("");
  return `<div style="font-family:Arial,sans-serif"><h2 style="color:#164e41">${esc(title)}</h2><table style="border-collapse:collapse">${body}</table></div>`;
}

// Sends a notification to the store inbox via Resend. Returns false when email is not configured.
export async function notifyStore(subject: string, html: string, opts: { replyTo?: string; attachments?: Attachment[] } = {}) {
  const to = process.env.NOTIFY_EMAIL;
  if (!to) return false;
  return sendEmail(to.split(",").map((s) => s.trim()), subject, html, opts);
}

export async function sendEmail(to: string[], subject: string, html: string, opts: { replyTo?: string; attachments?: Attachment[] } = {}) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.FROM_EMAIL ?? "Vardhman Website <onboarding@resend.dev>",
      to,
      subject,
      html,
      reply_to: opts.replyTo,
      attachments: opts.attachments,
    }),
  });
  if (!res.ok) console.error("Resend error", res.status, await res.text());
  return res.ok;
}
