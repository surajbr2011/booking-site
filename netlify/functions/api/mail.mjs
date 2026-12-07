// Emails via Resend (https://resend.com). Optional: without RESEND_API_KEY no emails are sent.
export async function sendMail(to, subject, text) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !to) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || "Exotica Agonda <onboarding@resend.dev>",
        to: [to],
        reply_to: process.env.RESORT_EMAIL || undefined,
        subject: String(subject).replace(/[\r\n]+/g, " "),
        text,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) console.error("[mail] failed", res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch (e) {
    console.error("[mail] error", e.message);
    return false;
  }
}
