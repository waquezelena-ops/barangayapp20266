/**
 * Resend Email Service
 * 
 * To use:
 * 1. Create an account at resend.com
 * 2. Get your API Key
 * 3. Add it to your environment variables or replace below (CAUTION: Do not commit keys to public repos)
 */

const RESEND_API_KEY = 're_123456789'; // REPLACE WITH ACTUAL KEY

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

export const sendEmail = async ({ to, subject, html }: SendEmailParams) => {
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'Barangay Hub <onboarding@resend.dev>', // Use verified domain in production
        to: [to],
        subject,
        html,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
        console.error('Resend Error:', data);
        return { error: data.message || 'Failed to send email' };
    }
    return { success: true, data };
  } catch (error) {
    console.error('Network Error:', error);
    return { error: 'Check your internet connection' };
  }
};

export const sendPasswordResetEmail = async (email: string, token: string) => {
    // In production, this would be a deep link: exp://.../--/reset?token=${token}
    const resetUrl = `https://barangay-hub.app/reset?token=${token}`; 
    
    return await sendEmail({
        to: email,
        subject: 'Reset Your Barangay Hub Password',
        html: `
            <div style="font-family: sans-serif; padding: 20px; color: #191c1e;">
                <h2 style="color: #00236f;">Password Reset Request</h2>
                <p>Hello,</p>
                <p>We received a request to reset your password for the Barangay Hub app. Click the button below to set a new password:</p>
                <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #00236f; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0;">Reset Password</a>
                <p style="font-size: 12px; color: #757682;">If you didn't request this, you can safely ignore this email. The link will expire in 1 hour.</p>
                <hr style="border: none; border-top: 1px solid #edeef0; margin: 20px 0;" />
                <p style="font-size: 10px; color: #757682;">Verification Token: <strong>${token}</strong> (Use this if the button doesn't work)</p>
            </div>
        `
    });
};
