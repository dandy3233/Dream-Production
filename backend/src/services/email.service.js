import { transporter } from '../config/mailer.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export const sendEmail = async ({ to, subject, html, text }) => {
  if (!transporter) {
    logger.info(`[EMAIL MOCK] To: ${to} | Subject: ${subject}`);
    return { mocked: true };
  }
  return transporter.sendMail({
    from: env.smtpFrom,
    to,
    subject,
    html,
    text,
  });
};

export const sendStudentPortalCredentialsEmail = async ({
  to,
  fullName,
  registrationNo,
  password,
  isReset = false,
}) => {
  if (!to || to.endsWith('@student.dreamproduction.com')) {
    return { sent: false, skipped: true };
  }

  const loginUrl = `${env.frontendUrl}/login`;
  const subject = isReset
    ? 'Your Dream Production Student Portal Password Reset'
    : 'Your Dream Production Student Portal Login Credentials';

  const text = [
    `Hello ${fullName || 'Student'},`,
    '',
    isReset
      ? `Your Dream Production Student Portal password has been reset.`
      : `Congratulations! Your registration${registrationNo ? ` (${registrationNo})` : ''} has been approved.`,
    '',
    'Student Portal Login Details:',
    `Portal URL: ${loginUrl}`,
    `Email: ${to}`,
    `Password: ${password}`,
    '',
    'Please sign in to check your enrollment status, payments, and certificate.',
    '',
    '— Dream Production Institution',
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; background:#f4f6f9; padding:24px; color:#0b213f;">
      <div style="max-width:560px; margin:0 auto; background:#ffffff; border-radius:14px; overflow:hidden; border:1px solid #e2e8f0;">
        <div style="background:#0b213f; padding:22px 28px; border-bottom:4px solid #d4af37;">
          <div style="font-size:12px; letter-spacing:2px; text-transform:uppercase; color:#d4af37; font-weight:bold;">
            Dream Production Institution
          </div>
          <h1 style="margin:6px 0 0; font-size:20px; color:#ffffff;">
            ${isReset ? 'Student Portal Password Reset' : 'Welcome to Student Portal'}
          </h1>
        </div>
        <div style="padding:26px 28px; font-size:14px; line-height:1.6; color:#334155;">
          <p style="margin-top:0;">Hello <strong style="color:#0b213f;">${fullName || 'Student'}</strong>,</p>
          <p>
            ${
              isReset
                ? 'Your Student Portal password has been reset by the academy administration.'
                : `Congratulations! Your registration${registrationNo ? ` (<strong>${registrationNo}</strong>)` : ''} has been approved.`
            }
          </p>
          <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:16px 18px; margin:18px 0;">
            <div style="font-size:11px; text-transform:uppercase; letter-spacing:1px; color:#64748b; font-weight:bold; margin-bottom:8px;">
              Your Login Credentials
            </div>
            <div style="margin-bottom:6px;"><strong>Email:</strong> <span style="font-family:monospace; color:#0b213f;">${to}</span></div>
            <div><strong>Password:</strong> <span style="font-family:monospace; color:#0b213f;">${password}</span></div>
          </div>
          <div style="text-align:center; margin:24px 0 12px;">
            <a href="${loginUrl}" style="display:inline-block; background:#0b213f; color:#ffffff; text-decoration:none; font-weight:bold; padding:12px 24px; border-radius:8px;">
              Sign In to Student Portal
            </a>
          </div>
          <p style="font-size:12px; color:#64748b; margin-bottom:0;">
            If the button doesn't work, open: <a href="${loginUrl}" style="color:#0077cc;">${loginUrl}</a>
          </p>
        </div>
      </div>
    </div>
  `;

  try {
    const info = await sendEmail({ to, subject, text, html });
    if (info?.mocked) return { sent: false, mocked: true };
    return { sent: true };
  } catch (err) {
    logger.error(`Failed to send student portal email to ${to}: ${err.message}`);
    return { sent: false, error: err.message };
  }
};
