import nodemailer from "nodemailer";


let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_USER,
    SMTP_PASS,
    SMTP_SECURE,
  } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.warn(
      "[mailer] SMTP_HOST / SMTP_USER / SMTP_PASS not set — emails will fail to send."
    );
  }

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: SMTP_SECURE === "true",
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  return transporter;
}

const FROM = () =>
  process.env.SMTP_FROM || `"GalleryPro" <${process.env.SMTP_USER}>`;

const CLIENT_URL = () => process.env.CLIENT_URL || "http://localhost:5173";


function baseWrapper(bodyHtml) {
  return `
  <div style="font-family: 'DM Sans', Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; color: #111827;">
    <div style="text-align:center; margin-bottom: 28px;">
      <div style="display:inline-flex; width:44px; height:44px; border-radius:12px; background:#1500fc; align-items:center; justify-content:center; color:#fff; font-weight:700; font-size:18px;">G</div>
    </div>
    ${bodyHtml}
    <p style="margin-top: 36px; font-size: 11px; color: #9ca3af; text-align: center;">
      © ${new Date().getFullYear()} GalleryPro. All rights reserved.
    </p>
  </div>`;
}

function invitationTemplate({ name, customMessage, acceptUrl, interestLabels }) {
  const greeting = name ? `Hi ${name},` : "Hi there,";
  const interestsBlock = interestLabels?.length
    ? `<p style="font-size:14px; color:#374151; line-height:1.6;">
         Based on your interests in <strong>${interestLabels.join(", ")}</strong>,
         we'd love for you to take a look.
       </p>`
    : "";

  return baseWrapper(`
    <h2 style="font-size: 20px; color: #111827; margin-bottom: 12px;">You're invited to GalleryPro</h2>
    <p style="font-size: 14px; color: #374151; line-height: 1.6;">${greeting}</p>
    ${interestsBlock}
    ${customMessage ? `<p style="font-size:14px; color:#374151; line-height:1.6;">${customMessage}</p>` : ""}
    <div style="text-align:center; margin: 28px 0;">
      <a href="${acceptUrl}" style="display:inline-block; background:#1500fc; color:#fff; text-decoration:none; padding: 12px 28px; border-radius: 10px; font-size: 14px; font-weight: 600;">
        Accept Invitation
      </a>
    </div>
    <p style="font-size: 12px; color: #9ca3af; line-height: 1.6;">
      If the button doesn't work, copy and paste this link into your browser:<br/>
      <a href="${acceptUrl}" style="color:#1500fc;">${acceptUrl}</a>
    </p>
  `);
}

function inquiryReceivedTemplate({ name, type }) {
  const typeLabel =
    type === "INTERNSHIP" ? "internship application" : "inquiry";
  return baseWrapper(`
    <h2 style="font-size: 20px; color: #111827; margin-bottom: 12px;">We received your ${typeLabel}</h2>
    <p style="font-size: 14px; color: #374151; line-height: 1.6;">
      Hi ${name || "there"}, thanks for reaching out. Our team will review your ${typeLabel}
      and get back to you shortly.
    </p>
  `);
}


export async function sendInvitationEmail({
  to,
  name,
  token,
  customMessage,
  interestLabels = [],
}) {
  const acceptUrl = `${CLIENT_URL()}/invite/${token}`;
  const html = invitationTemplate({ name, customMessage, acceptUrl, interestLabels });

  return getTransporter().sendMail({
    from: FROM(),
    to,
    subject: "You're invited to GalleryPro",
    html,
  });
}

export async function sendInquiryConfirmation({ to, name, type }) {
  const html = inquiryReceivedTemplate({ name, type });
  return getTransporter().sendMail({
    from: FROM(),
    to,
    subject: "We received your submission — GalleryPro",
    html,
  });
}

export default { sendInvitationEmail, sendInquiryConfirmation };