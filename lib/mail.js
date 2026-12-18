import nodemailer from "nodemailer";

let transporter;
export function mailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function getTransport() {
  transporter ||= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transporter;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export async function sendVerificationEmail({ to, name, link }) {
  const first = esc((name || "there").split(" ")[0]);
  const html = `<!doctype html><html><body style="margin:0;background:#FBF7EF;font-family:Inter,Arial,sans-serif;color:#231F1C">
  <div style="max-width:520px;margin:0 auto;padding:32px 20px">
    <div style="font-size:22px;font-weight:700;color:#0A6B69;margin-bottom:20px">PawPoint</div>
    <div style="background:#fff;border:1px solid #E7DFD0;border-radius:18px;padding:32px">
      <h1 style="font-size:22px;margin:0 0 12px">Confirm your email</h1>
      <p style="font-size:15px;line-height:1.6;color:#6E6459;margin:0 0 24px">Hi ${first}, thanks for joining PawPoint. Please confirm your email address to activate your account and log in.</p>
      <a href="${link}" style="display:inline-block;background:#231F1C;color:#fff;text-decoration:none;font-weight:600;font-size:15px;padding:14px 28px;border-radius:11px">Verify my email</a>
      <p style="font-size:12.5px;line-height:1.6;color:#6E6459;margin:24px 0 0">This link expires in 24 hours. If the button doesn't work, copy this address into your browser:<br><span style="word-break:break-all;color:#0A6B69">${esc(link)}</span></p>
    </div>
    <p style="font-size:12px;color:#9a8f80;margin:18px 4px 0">If you didn't create a PawPoint account, you can safely ignore this email.</p>
  </div></body></html>`;
  const text = `Hi ${name || "there"},\n\nConfirm your email to activate your PawPoint account:\n${link}\n\nThis link expires in 24 hours. If you didn't sign up, ignore this email.`;

  if (!mailConfigured()) {
    if (process.env.NODE_ENV === "production") throw new Error("SMTP is not configured");
    console.log(`\n[mail disabled] Verification link for ${to}:\n${link}\n`); // dev convenience only
    return;
  }
  await getTransport().sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject: "Confirm your PawPoint email",
    text,
    html,
  });
}

/** Tells a vet / shop owner the outcome of the admin review. Best-effort: callers must not fail if it throws. */
export async function sendDecisionEmail({ to, name, kind, approved, reason, link }) {
  const what = kind === "vet" ? "clinic" : "shop";
  const first = esc((name || "there").split(" ")[0]);
  const subject = approved ? `Your ${what} is approved on PawPoint` : `Your ${what} needs changes — PawPoint`;
  const body = approved
    ? `Good news — your ${what} has been verified and is now visible to pet owners on PawPoint.`
    : `We couldn't approve your ${what} yet.${reason ? ` Reason: ${esc(reason)}` : ""} You can update your details and documents and submit it again.`;
  const html = `<!doctype html><html><body style="margin:0;background:#FBF7EF;font-family:Inter,Arial,sans-serif;color:#231F1C">
  <div style="max-width:520px;margin:0 auto;padding:32px 20px">
    <div style="font-size:22px;font-weight:700;color:#0A6B69;margin-bottom:20px">PawPoint</div>
    <div style="background:#fff;border:1px solid #E7DFD0;border-radius:18px;padding:32px">
      <h1 style="font-size:22px;margin:0 0 12px">${approved ? "You're verified" : "Review update"}</h1>
      <p style="font-size:15px;line-height:1.6;color:#6E6459;margin:0 0 24px">Hi ${first}, ${body}</p>
      <a href="${link}" style="display:inline-block;background:#231F1C;color:#fff;text-decoration:none;font-weight:600;font-size:15px;padding:14px 28px;border-radius:11px">${approved ? "View my profile" : "Update my details"}</a>
    </div></div></body></html>`;
  const text = `Hi ${name || "there"},\n\n${body.replace(/&amp;|&lt;|&gt;|&quot;/g, "")}\n\n${link}`;
  if (!mailConfigured()) {
    console.log(`\n[mail disabled] ${subject} -> ${to}\n`);
    return;
  }
  await getTransport().sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject, text, html });
}
