/* eslint-disable @typescript-eslint/no-explicit-any */
import { Resend } from "resend";
import { logger } from "./logger";
import dotenv from "dotenv";

dotenv.config();

const { RESEND_SENDER_EMAIL, BASE_URL, NEXT_PUBLIC_APP_URL } = process.env;

let resendClient: Resend | null = null;
function getResend() {
  if (!resendClient) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error("Missing API key. Pass it to the constructor `new Resend(\"re_123\")`");
    }
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

const EMAIL_BASE_URL = BASE_URL || NEXT_PUBLIC_APP_URL || "https://jovit.com.ng";
const LOGO_URL = `${EMAIL_BASE_URL}/images/jovit-logo-mascot.png`;

const emailWrapper = (content: string, previewText: string) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${previewText}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Ubuntu:wght@300;400;500;700&display=swap');
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Ubuntu', Arial, sans-serif; background-color: #FFFBF5; color: #2E7D32; }
    a { color: #F26B21; text-decoration: none; }
    a:hover { text-decoration: underline; }
  </style>
</head>
<body style="background-color:#FFFBF5; padding: 40px 16px;">

  <!-- Wrapper -->
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px; margin:0 auto;">
    <tr>
      <td>

        <!-- Header -->
        <table width="100%" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #2E7D32 0%, #1B5E20 100%); border-radius: 16px 16px 0 0; overflow: hidden;">
          <tr>
            <td style="padding: 32px 40px; text-align: center;">
              <img
                src="${LOGO_URL}"
                alt="JOVIT"
                width="140"
                height="108"
                style="display:block; margin: 0 auto 16px auto; border-radius: 8px; max-height: 80px; object-fit: contain;"
              />
              <p style="color: #7CB342; font-size: 12px; letter-spacing: 3px; text-transform: uppercase; margin: 0; font-weight: 500;">
                Irresistible Experience
              </p>
            </td>
          </tr>
          <!-- Orange accent bar -->
          <tr>
            <td style="height: 4px; background: linear-gradient(90deg, #F26B21, #7CB342, #F26B21);"></td>
          </tr>
        </table>

        <!-- Body -->
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #FFFFFF; padding: 0;">
          <tr>
            <td style="padding: 40px 40px 32px 40px;">
              ${content}
            </td>
          </tr>
        </table>

        <!-- Footer -->
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #2E7D32; border-radius: 0 0 16px 16px; overflow: hidden;">
          <tr>
            <td style="height: 2px; background: linear-gradient(90deg, #F26B21, #7CB342, #F26B21);"></td>
          </tr>
          <tr>
            <td style="padding: 28px 40px; text-align: center;">
              <p style="color: #7CB342; font-size: 16px; font-weight: 700; margin: 0 0 4px 0;">
                JOVIT
              </p>
              <p style="color: #CBD5E1; font-size: 12px; margin: 0 0 16px 0;">
                Irresistible Experience
              </p>
              <p style="color: #94A3B8; font-size: 11px; margin: 0 0 8px 0;">
                Aba · Umuahia · Port Harcourt
              </p>
              <p style="font-size: 11px; margin: 0 0 8px 0;">
                <a href="https://www.facebook.com/p/Jovit-Mall-Aba-61577295038235/" style="color: #7CB342;">Facebook</a> · <a href="https://www.instagram.com/jovitmall/" style="color: #7CB342;">Instagram</a> · <a href="https://www.tiktok.com/@jovit.mall.aba" style="color: #7CB342;">TikTok</a> · <a href="https://wa.me/2348138137562" style="color: #7CB342;">WhatsApp</a>
              </p>
              <p style="color: #94A3B8; font-size: 11px; margin: 0 0 8px 0;">
                © 2026 JOVIT Group. All rights reserved.
              </p>
              <p style="color: #94A3B8; font-size: 11px; margin: 0;">
                You received this email because you have an account with us.
              </p>
            </td>
          </tr>
        </table>

      </td>
    </tr>
  </table>
</body>
</html>
`;

export const sendVerificationEmail = async (
  email: string,
  firstName: string,
  token: string,
) => {
  try {
    const verificationUrl = `${EMAIL_BASE_URL}/auth/verify-email?token=${token}`;

    const content = `
      <h1 style="color: #2E7D32; font-size: 26px; font-weight: 700; margin: 0 0 8px 0;">
        Welcome, ${firstName}! 🌟
      </h1>
      <p style="color: #F26B21; font-size: 14px; font-weight: 500; margin: 0 0 24px 0; text-transform: uppercase; letter-spacing: 1px;">
        Verify Your Email Address
      </p>

      <p style="color: #1F2937; font-size: 15px; line-height: 1.7; margin: 0 0 20px 0;">
        Thank you for joining <strong>JOVIT</strong>! We're thrilled to have you as part of our beauty community. To get started, please verify your email address by clicking the button below.
      </p>

      <p style="color: #1F2937; font-size: 15px; line-height: 1.7; margin: 0 0 32px 0;">
        Once verified, you'll have full access to exclusive beauty products, personalized recommendations, and member-only offers.
      </p>

      <!-- CTA Button -->
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td style="text-align: center; padding: 8px 0 32px 0;">
            <a
              href="${verificationUrl}"
              style="
                display: inline-block;
                background: linear-gradient(135deg, #F26B21, #7CB342);
                color: #FFFFFF;
                font-family: 'Ubuntu', Arial, sans-serif;
                font-size: 16px;
                font-weight: 700;
                padding: 16px 40px;
                border-radius: 50px;
                text-decoration: none;
                letter-spacing: 0.5px;
                box-shadow: 0 4px 15px rgba(242, 107, 33, 0.4);
              "
            >
              Verify My Email
            </a>
          </td>
        </tr>
      </table>

      <!-- Divider -->
      <table width="100%" cellpadding="0" cellspacing="0" style="margin: 0 0 24px 0;">
        <tr>
          <td style="border-top: 1px solid #E5E7EB; height: 1px;"></td>
        </tr>
      </table>

      <p style="color: #6B7280; font-size: 13px; line-height: 1.6; margin: 0 0 8px 0;">
        If the button doesn't work, copy and paste this link into your browser:
      </p>
      <p style="margin: 0 0 24px 0;">
        <a href="${verificationUrl}" style="color: #F26B21; font-size: 13px; word-break: break-all;">
          ${verificationUrl}
        </a>
      </p>

      <div style="background-color: #FFFBF5; border-left: 4px solid #F26B21; padding: 12px 16px; border-radius: 0 8px 8px 0;">
        <p style="color: #6A2C91; font-size: 13px; margin: 0;">
          ⏰ This verification link expires in <strong>24 hours</strong>.
        </p>
      </div>
    `;

    const data = await getResend().emails.send({
      from: `JOVIT <${RESEND_SENDER_EMAIL}>`,
      to: [email],
      subject: `Welcome to JOVIT — Verify Your Email, ${firstName}!`,
      html: emailWrapper(content, `Verify your email for JOVIT`),
    });

    return data;
  } catch (error: any) {
    logger.error("Email Sending Error:", error);
    throw new Error("Failed to send verification email");
  }
};

export const sendOrderConfirmationEmail = async (
  email: string,
  firstName: string,
  order: {
    orderNumber: string;
    total: number;
    currency?: string;
    items: Array<{ name: string; quantity: number; subtotal: number; image?: string }>;
    shippingAddress?: { fullName: string; addressLine1: string; city: string; state: string; country?: string };
  },
) => {
  try {
    const orderUrl = `${EMAIL_BASE_URL}/dashboard/orders`;

    const itemsRows = order.items
      .map(
        (item) => `
          <tr>
            <td style="padding: 12px 0; border-bottom: 1px solid #E5E7EB;">
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="vertical-align: middle; padding-right: 12px;">
                    ${item.image ? `<img src="${item.image}" alt="${item.name}" width="48" height="48" style="border-radius: 8px; object-fit: cover;" />` : ""}
                  </td>
                  <td style="vertical-align: middle;">
                    <p style="color: #2E7D32; font-size: 14px; font-weight: 500; margin: 0;">${item.name}</p>
                    <p style="color: #6B7280; font-size: 12px; margin: 2px 0 0 0;">Qty: ${item.quantity}</p>
                  </td>
                </tr>
              </table>
            </td>
            <td style="padding: 12px 0; border-bottom: 1px solid #E5E7EB; text-align: right;">
              <p style="color: #2E7D32; font-size: 14px; font-weight: 500; margin: 0;">
                ${(order.currency || "NGN")} ${item.subtotal.toLocaleString()}
              </p>
            </td>
          </tr>
        `,
      )
      .join("");

    const addressBlock = order.shippingAddress
      ? `
        <div style="background-color: #FFFBF5; border-left: 4px solid #F26B21; padding: 16px; border-radius: 0 8px 8px 0; margin: 24px 0 0 0;">
          <p style="color: #F26B21; font-size: 12px; font-weight: 500; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 8px 0;">
            Shipping Address
          </p>
          <p style="color: #1F2937; font-size: 14px; line-height: 1.6; margin: 0;">
            <strong>${order.shippingAddress.fullName}</strong><br/>
            ${order.shippingAddress.addressLine1}<br/>
            ${order.shippingAddress.city}, ${order.shippingAddress.state}<br/>
            ${order.shippingAddress.country || "Nigeria"}
          </p>
        </div>
      `
      : "";

    const content = `
      <h1 style="color: #2E7D32; font-size: 26px; font-weight: 700; margin: 0 0 8px 0;">
        Order Confirmed, ${firstName}! 🎉
      </h1>
      <p style="color: #F26B21; font-size: 14px; font-weight: 500; margin: 0 0 24px 0; text-transform: uppercase; letter-spacing: 1px;">
        Order #${order.orderNumber}
      </p>

      <p style="color: #1F2937; font-size: 15px; line-height: 1.7; margin: 0 0 24px 0;">
        Thank you for your purchase from <strong>JOVIT</strong>! Your payment was received successfully and we're now preparing your order for shipment.
      </p>

      <table width="100%" cellpadding="0" cellspacing="0" style="margin: 0 0 24px 0;">
        <tr>
          <td style="padding: 8px 0; border-bottom: 2px solid #E5E7EB;">
            <p style="color: #2E7D32; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin: 0;">Item</p>
          </td>
          <td style="padding: 8px 0; border-bottom: 2px solid #E5E7EB; text-align: right;">
            <p style="color: #2E7D32; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin: 0;">Subtotal</p>
          </td>
        </tr>
        ${itemsRows}
        <tr>
          <td style="padding: 16px 0 0 0; text-align: right;">
            <p style="color: #2E7D32; font-size: 18px; font-weight: 700; margin: 0;">Total</p>
          </td>
          <td style="padding: 16px 0 0 0; text-align: right;">
            <p style="color: #F26B21; font-size: 18px; font-weight: 700; margin: 0;">
              ${order.currency || "NGN"} ${order.total.toLocaleString()}
            </p>
          </td>
        </tr>
      </table>

      ${addressBlock}

      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td style="text-align: center; padding: 24px 0 16px 0;">
            <a
              href="${orderUrl}"
              style="
                display: inline-block;
                background: linear-gradient(135deg, #F26B21, #7CB342);
                color: #FFFFFF;
                font-family: 'Ubuntu', Arial, sans-serif;
                font-size: 16px;
                font-weight: 700;
                padding: 16px 40px;
                border-radius: 50px;
                text-decoration: none;
                letter-spacing: 0.5px;
                box-shadow: 0 4px 15px rgba(242, 107, 33, 0.4);
              "
            >
              Track My Order
            </a>
          </td>
        </tr>
      </table>

      <p style="color: #6B7280; font-size: 13px; line-height: 1.6; margin: 16px 0 0 0;">
        You can view your full order details and tracking information anytime from your dashboard.
      </p>
    `;

    return await getResend().emails.send({
      from: `JOVIT <${RESEND_SENDER_EMAIL}>`,
      to: [email],
      subject: `Order Confirmed — ${order.orderNumber} | JOVIT`,
      html: emailWrapper(content, `Order ${order.orderNumber} confirmed`),
    });
  } catch (error: any) {
    logger.error("Order Confirmation Email Error:", error);
    throw error;
  }
};

export const sendPasswordResetEmail = async (email: string, token: string) => {
  try {
    const resetUrl = `${EMAIL_BASE_URL}/auth/reset-password?token=${token}`;

    const content = `
      <h1 style="color: #2E7D32; font-size: 26px; font-weight: 700; margin: 0 0 8px 0;">
        Password Reset Request
      </h1>
      <p style="color: #F26B21; font-size: 14px; font-weight: 500; margin: 0 0 24px 0; text-transform: uppercase; letter-spacing: 1px;">
        Secure Account Recovery
      </p>

      <p style="color: #1F2937; font-size: 15px; line-height: 1.7; margin: 0 0 20px 0;">
        We received a request to reset the password for your <strong>JOVIT</strong> account. If you made this request, click the button below to set a new password.
      </p>

      <!-- CTA Button -->
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td style="text-align: center; padding: 8px 0 32px 0;">
            <a
              href="${resetUrl}"
              style="
                display: inline-block;
                background: linear-gradient(135deg, #2E7D32, #1B5E20);
                color: #FFFFFF;
                font-family: 'Ubuntu', Arial, sans-serif;
                font-size: 16px;
                font-weight: 700;
                padding: 16px 40px;
                border-radius: 50px;
                text-decoration: none;
                letter-spacing: 0.5px;
                box-shadow: 0 4px 15px rgba(46, 125, 50, 0.4);
              "
            >
              Reset My Password
            </a>
          </td>
        </tr>
      </table>

      <!-- Divider -->
      <table width="100%" cellpadding="0" cellspacing="0" style="margin: 0 0 24px 0;">
        <tr>
          <td style="border-top: 1px solid #E5E7EB; height: 1px;"></td>
        </tr>
      </table>

      <p style="color: #6B7280; font-size: 13px; line-height: 1.6; margin: 0 0 8px 0;">
        If the button doesn't work, copy and paste this link into your browser:
      </p>
      <p style="margin: 0 0 24px 0;">
        <a href="${resetUrl}" style="color: #F26B21; font-size: 13px; word-break: break-all;">
          ${resetUrl}
        </a>
      </p>

      <div style="background-color: #FFFBF5; border-left: 4px solid #F26B21; padding: 12px 16px; border-radius: 0 8px 8px 0; margin: 0 0 16px 0;">
        <p style="color: #6A2C91; font-size: 13px; margin: 0;">
          ⏰ This reset link expires in <strong>1 hour</strong> for your security.
        </p>
      </div>

      <div style="background-color: #FEF2F2; border-left: 4px solid #DC2626; padding: 12px 16px; border-radius: 0 8px 8px 0;">
        <p style="color: #991B1B; font-size: 13px; margin: 0;">
          🔒 If you did <strong>not</strong> request a password reset, please ignore this email. Your account remains secure.
        </p>
      </div>
    `;

    return await getResend().emails.send({
      from: `JOVIT <${RESEND_SENDER_EMAIL}>`,
      to: [email],
      subject: "Reset Your JOVIT Password",
      html: emailWrapper(content, "Reset your JOVIT password"),
    });
  } catch (error: any) {
    logger.error("Reset Email Error:", error);
    throw error;
  }
};
