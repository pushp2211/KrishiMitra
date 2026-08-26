import axios from 'axios';
import nodemailer from 'nodemailer';

const getClientBaseUrl = () => process.env.CLIENT_URL || 'http://localhost:5173';

export const sendEmail = async (to, subject, html) => {
  const brevoApiKey = process.env.BREVO_API_KEY;
  const resendApiKey = process.env.RESEND_API_KEY;
  let lastError = null;

  // 1. Primary: Brevo Transactional Email API
  if (brevoApiKey) {
    try {
      const res = await axios.post(
        'https://api.brevo.com/v3/smtp/email',
        {
          sender: {
            email: process.env.EMAIL_USER || 'contact.developer.dev@gmail.com',
            name: 'PlantCare AI',
          },
          to: Array.isArray(to) ? to.map((email) => ({ email })) : [{ email: to }],
          subject,
          htmlContent: html,
        },
        {
          headers: {
            'api-key': brevoApiKey,
            'Content-Type': 'application/json',
          },
          timeout: 15000,
        }
      );

      console.log('[BREVO EMAIL] Email sent successfully via Brevo API:', res.data);
      return res.data;
    } catch (brevoError) {
      const message = brevoError.response?.data?.message || brevoError.message;
      console.warn('[BREVO EMAIL NOTICE] Brevo API responded with:', message);
      lastError = new Error(`Brevo: ${message}`);
    }
  }

  // 2. Failover: Resend API
  if (resendApiKey) {
    try {
      const resendRes = await axios.post(
        'https://api.resend.com/emails',
        {
          from: 'PlantCare AI <onboarding@resend.dev>',
          to: Array.isArray(to) ? to : [to],
          subject,
          html,
        },
        {
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 15000,
        }
      );
      console.log('[RESEND EMAIL] Email sent successfully via Resend API:', resendRes.data);
      return resendRes.data;
    } catch (resendError) {
      const message = resendError.response?.data?.message || resendError.message;
      console.warn('[RESEND EMAIL NOTICE] Resend responded with:', message);
      lastError = new Error(`Resend: ${message}`);
    }
  }

  // 3. Failover: Gmail SMTP Transporter
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      const mailInfo = await transporter.sendMail({
        from: `"PlantCare AI" <${process.env.EMAIL_USER}>`,
        to: Array.isArray(to) ? to.join(', ') : to,
        subject,
        html,
      });

      console.log('[GMAIL SMTP] Email sent successfully via SMTP:', mailInfo.messageId);
      return mailInfo;
    } catch (smtpError) {
      console.error('[SMTP EMAIL ERROR] Gmail SMTP error:', smtpError.message);
      lastError = new Error(`SMTP: ${smtpError.message}`);
    }
  }

  throw lastError || new Error('No working email provider configured');
};

export const sendVerificationEmail = async (userEmail, token) => {
  const encodedToken = encodeURIComponent(token);
  const verificationLink = `${getClientBaseUrl()}/verify-email?token=${encodedToken}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h2 style="color: #2e7d32; margin-bottom: 6px; font-size: 24px;">🌿 PlantCare AI</h2>
        <p style="color: #64748b; font-size: 14px; margin: 0;">Smart Plant Disease Detection & Crop Management</p>
      </div>
      <div style="border-top: 1px solid #f1f5f9; padding-top: 20px;">
        <h3 style="color: #1e293b; font-size: 18px; margin-bottom: 12px;">Verify your email address</h3>
        <p style="color: #475569; font-size: 15px; line-height: 1.6;">
          Thank you for registering with PlantCare AI. Please click the button below to verify your email address, activate your account, and complete your registration.
        </p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="${verificationLink}" target="_blank" style="background-color: #2e7d32; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 15px; display: inline-block; box-shadow: 0 4px 6px -1px rgba(46, 125, 50, 0.2);">
            Verify Email & Complete Registration
          </a>
        </div>
        <p style="color: #64748b; font-size: 13px; margin-bottom: 4px;">Or copy and paste this verification link in your browser:</p>
        <p style="color: #2e7d32; font-size: 12px; word-break: break-all; margin-top: 0;">
          <a href="${verificationLink}" target="_blank" style="color: #2e7d32;">${verificationLink}</a>
        </p>
        <p style="color: #94a3b8; font-size: 12px; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px;">
          This verification link expires in 1 hour. If you did not create an account, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;

  return await sendEmail(userEmail, 'Verify Your Email - PlantCare AI', html);
};

export const sendPasswordResetEmail = async (userEmail, token) => {
  const encodedToken = encodeURIComponent(token);
  const resetLink = `${getClientBaseUrl()}/reset-password?token=${encodedToken}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h2 style="color: #2e7d32; margin-bottom: 6px; font-size: 24px;">🌿 PlantCare AI</h2>
        <p style="color: #64748b; font-size: 14px; margin: 0;">Password Reset Request</p>
      </div>
      <div style="border-top: 1px solid #f1f5f9; padding-top: 20px;">
        <p style="color: #475569; font-size: 15px; line-height: 1.6;">
          You requested to reset your password for your PlantCare AI account. Click the button below to set a new password:
        </p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="${resetLink}" target="_blank" style="background-color: #2e7d32; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 15px; display: inline-block;">
            Reset Password
          </a>
        </div>
        <p style="color: #64748b; font-size: 13px; margin-bottom: 4px;">Or copy and paste this reset link in your browser:</p>
        <p style="color: #2e7d32; font-size: 12px; word-break: break-all; margin-top: 0;">
          <a href="${resetLink}" target="_blank" style="color: #2e7d32;">${resetLink}</a>
        </p>
        <p style="color: #94a3b8; font-size: 12px; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px;">
          This reset link will expire in 1 hour. If you did not request this, please ignore this email.
        </p>
      </div>
    </div>
  `;

  return await sendEmail(userEmail, 'Reset Your Password - PlantCare AI', html);
};
