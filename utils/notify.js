const nodemailer = require("nodemailer");

const NOTIFY_EMAIL = process.env.NOTIFY_EMAIL || "ilyana.mokrani@gmail.com";

function smtpAuth() {
  const user = String(process.env.SMTP_USER || "").trim();
  const pass = String(process.env.SMTP_PASS || "").replace(/\s+/g, "");
  if (!user || !pass) return null;
  return { user, pass };
}

function transporterFor(auth) {
  const port = Number(process.env.SMTP_PORT || 465);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: String(port) !== "587",
    auth,
  });
}

/**
 * Send any shop email via SMTP. Returns true when sent.
 */
async function sendMail({ to, subject, text, html, replyTo }) {
  const auth = smtpAuth();
  if (!auth) {
    console.error("Email skipped: set SMTP_USER and SMTP_PASS");
    return false;
  }
  const transporter = transporterFor(auth);
  await transporter.sendMail({
    from: `"Berry Studio" <${auth.user}>`,
    to,
    replyTo: replyTo || undefined,
    subject,
    text,
    html,
  });
  return true;
}

/**
 * Email the shop owner. Never throws — signup and messages still succeed if mail fails.
 */
async function notifyOwner({ type, name, email, subject, message }) {
  const who = String(name || "Guest").slice(0, 120);
  const address = String(email || "").slice(0, 160);
  const topic = String(subject || "").slice(0, 160);
  const text = String(message || "").slice(0, 4000);
  const title =
    type === "register" ? "Berry Studio — new user registered" : "Berry Studio — new message";
  const body =
    type === "register"
      ? `${who} (${address || "no email"}) just created an account.`
      : `${who} (${address || "guest"}) sent a message${topic ? `: ${topic}` : ""}.\n\n${text}`;

  try {
    await sendMail({
      to: NOTIFY_EMAIL,
      replyTo: address || undefined,
      subject: title,
      text: body,
    });
  } catch (error) {
    console.error("Notification email failed", error.message);
  }
}

module.exports = notifyOwner;
module.exports.sendMail = sendMail;
module.exports.NOTIFY_EMAIL = NOTIFY_EMAIL;
