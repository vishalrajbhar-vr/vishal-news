import nodemailer from "nodemailer";

const sendEmail = async ({
  to,
  subject,
  html,
  replyTo,
}) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",

      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    const mailOptions = {
      from: {
        name: "News Tooth News Portal",
        address: process.env.EMAIL_USER,
      },

      to,

      subject,

      html,
    };

    if (replyTo) {
      mailOptions.replyTo = replyTo;
    }

    const info = await transporter.sendMail(mailOptions);

    console.log("EMAIL SENT:", info.messageId);

    return {
      success: true,
      messageId: info.messageId,
    };
  } catch (error) {
    console.error("EMAIL SEND ERROR:", error);

    throw error;
  }
};

export default sendEmail;