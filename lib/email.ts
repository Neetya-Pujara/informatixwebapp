import 'server-only';
import { Resend } from 'resend';
import { escapeHtml, siteUrl } from '@/lib/utils';

type Mail = { to: string; subject: string; heading: string; paragraphs: string[]; button?: { label: string; url: string } };

/** Sends a branded email through Resend. If Resend isn't configured yet the
 *  email is skipped; the student still gets the in-app notification. */
export async function sendEmail(mail: Mail): Promise<{ sent: boolean }> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    console.warn(`[email] Resend not configured, skipped: "${mail.subject}"`);
    return { sent: false };
  }
  const button = mail.button
    ? `<p style="margin:28px 0"><a href="${escapeHtml(mail.button.url)}" style="background:#EE4F82;color:#fff;text-decoration:none;font-weight:700;padding:12px 24px;border-radius:999px;display:inline-block">${escapeHtml(mail.button.label)}</a></p>`
    : '';
  const html = `<!doctype html><html><body style="margin:0;background:#FDFCF8;font-family:Inter,Arial,sans-serif;color:#2D1B4D">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px">
    <p style="font-size:20px;font-weight:800;margin:0 0 24px">Informatix<span style="color:#EE4F82">Girls</span></p>
    <h1 style="font-size:24px;margin:0 0 16px">${escapeHtml(mail.heading)}</h1>
    ${mail.paragraphs.map((p) => `<p style="font-size:16px;line-height:1.6;color:#5B5470">${escapeHtml(p)}</p>`).join('')}
    ${button}
    <p style="font-size:13px;color:#5B5470;margin-top:32px">You're getting this because you have an account at <a href="${siteUrl()}" style="color:#C8245F">Informatix Girls</a>.</p>
  </div></body></html>`;
  try {
    const resend = new Resend(key);
    const { error } = await resend.emails.send({ from, to: mail.to, subject: mail.subject, html });
    if (error) {
      console.error('[email] Resend error', error);
      return { sent: false };
    }
    return { sent: true };
  } catch (e) {
    console.error('[email] failed', e);
    return { sent: false };
  }
}
