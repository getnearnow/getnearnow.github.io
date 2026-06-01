import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY!);

export async function sendOtpEmail(email: string, otp: string): Promise<void> {
  await resend.emails.send({
    from: 'NearNow <noreply@nearnow.app>',
    to: email,
    subject: `${otp} — your NearNow login code`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px;background:#0a0a0b;color:#f4f4f5;border-radius:12px;">
        <h1 style="font-size:24px;font-weight:700;margin:0 0 8px;">NearNow</h1>
        <p style="color:#a1a1aa;margin:0 0 32px;font-size:14px;">Hyperlocal. Real-time. Gone by evening.</p>
        <p style="margin:0 0 16px;">Your login code:</p>
        <div style="font-size:40px;font-weight:700;letter-spacing:12px;font-family:monospace;color:#4ade80;margin:0 0 24px;">${otp}</div>
        <p style="color:#a1a1aa;font-size:13px;margin:0;">This code expires in 5 minutes. Don't share it with anyone.</p>
      </div>
    `,
  });
}

export async function sendWorkVerificationEmail(
  workEmail: string,
  verifyUrl: string,
  displayName: string
): Promise<void> {
  await resend.emails.send({
    from: 'NearNow <noreply@nearnow.app>',
    to: workEmail,
    subject: 'Verify your work email on NearNow',
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px;background:#0a0a0b;color:#f4f4f5;border-radius:12px;">
        <h1 style="font-size:24px;font-weight:700;margin:0 0 8px;">NearNow</h1>
        <p style="margin:0 0 24px;">Hi ${displayName},</p>
        <p style="margin:0 0 24px;">Click below to verify your work email and get your verified badge.</p>
        <a href="${verifyUrl}" style="display:inline-block;background:#4ade80;color:#0a0a0b;padding:12px 24px;border-radius:8px;font-weight:600;text-decoration:none;">Verify Work Email</a>
        <p style="color:#a1a1aa;font-size:13px;margin:24px 0 0;">This link expires in 24 hours.</p>
      </div>
    `,
  });
}
