import nodemailer from 'nodemailer';

const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

/**
 * Send a 6-digit OTP to a staff/admin email for password reset
 */
export const sendOTPEmail = async (toEmail, otp, firstName) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: process.env.EMAIL_FROM || `Raphael's Academy School <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: "Password Reset OTP - Raphael's Academy School",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
        <div style="background: #1d4ed8; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
          <h2 style="color: white; margin: 0;">Raphael's Academy School</h2>
          <p style="color: #bfdbfe; margin: 4px 0 0;">Password Reset Request</p>
        </div>
        <div style="background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;">
          <p style="color: #374151;">Dear <strong>${firstName}</strong>,</p>
          <p style="color: #374151;">You requested a password reset. Use the OTP below to reset your password. It expires in <strong>10 minutes</strong>.</p>
          <div style="text-align: center; margin: 30px 0;">
            <div style="display: inline-block; background: #1d4ed8; color: white; font-size: 36px; font-weight: bold; letter-spacing: 12px; padding: 16px 32px; border-radius: 8px;">
              ${otp}
            </div>
          </div>
          <p style="color: #6b7280; font-size: 13px;">If you did not request this, please ignore this email. Your password will remain unchanged.</p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
          <p style="color: #9ca3af; font-size: 12px; text-align: center;">Raphael's Academy School Management System</p>
        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};
