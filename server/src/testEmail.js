import "dotenv/config";
import sendEmail from "./utils/emailService.js";

const testEmail = async () => {
  try {
    await sendEmail({
      to: process.env.SMTP_USER,
      subject: "AutoVerse India - Email Test",
      html: `
        <div style="font-family: Arial; padding: 20px;">
          <h2>Welcome to AutoVerse India!</h2>
          <p>Your email notification system is working successfully.</p>
          <p>Test Drive Email Notifications are ready to configure.</p>
        </div>
      `,
    });

    console.log("Test email sent successfully!");
  } catch (error) {
    console.error("Email Test Failed:", error.message);
  }
};

testEmail();
