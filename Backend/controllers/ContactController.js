import Contact from "../models/Contact.js";
import createSuperAdminNotification from "../utils/createSuperAdminNotification.js";
import sendEmail from "../utils/sendEmail.js";

export const sendContactMessage = async (req, res) => {
    try {
        const { name, email, phone, subject, message } = req.body;

        if (!name || !email || !phone || !subject || !message) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        // STEP 1 - SAVE CONTACT IN DATABASE

        const contact = await Contact.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            phone: phone.trim(),
            subject: subject.trim(),
            message: message.trim(),
        });

        // STEP 2 - NOTIFY SUPER ADMIN

        await createSuperAdminNotification({
            title: "New Contact Message",
            message: contact.message,
            type: "Contact",
            relatedType: "Contact",
            relatedId: contact._id,
            action: "SUBMITTED",
            contact: {
                name: contact.name,
                email: contact.email,
                phone: contact.phone,
                subject: contact.subject,
            },
        });

        // STEP 3 - SEND MAIL

        try {
            await sendEmail({
                to: process.env.CONTACT_RECEIVER_EMAIL,

                subject: `NewsTooth - Contact Us | ${subject}`,
html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>News Tooth - Contact Message</title>
</head>

<body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">

  <table width="100%" cellpadding="0" cellspacing="0" border="0"
    style="background:#f3f4f6;padding:35px 15px;">

    <tr>
      <td align="center">

        <table width="650" cellpadding="0" cellspacing="0" border="0"
          style="max-width:650px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">

          <!-- HEADER -->
          <tr>
            <td style="background:linear-gradient(135deg,#dc2626,#1e3a8a);padding:22px 30px;text-align:center;">

              <h1 style="margin:0;color:#ffffff;font-size:26px;font-weight:700;">
                News Tooth
              </h1>

              <p style="margin:7px 0 0;color:#ffffff;font-size:13px;opacity:0.9;">
                News • Information • News
              </p>

              <div style="width:65px;height:4px;background:#ffffff;margin:18px auto 0;border-radius:5px;"></div>

            </td>
          </tr>

          <!-- INTRO -->
          <tr>
            <td style="padding:28px 30px 10px;">

              <h2 style="margin:0 0 8px;font-size:20px;color:#111827;">
                You have received a new message
              </h2>

              <p style="margin:0;font-size:14px;color:#6b7280;line-height:1.6;">
                A visitor has submitted a new message through the
                <strong style="color:#dc2626;">
                  News Tooth Contact Us
                </strong>
                form.
              </p>

            </td>
          </tr>

          <!-- DETAILS -->
          <tr>
            <td style="padding:20px 30px 30px;">

              <p style="margin:0 0 12px;font-size:14px;">
                <strong style="color:#111827;">Name:</strong>
                ${name}
              </p>

              <p style="margin:0 0 12px;font-size:14px;">
                <strong style="color:#111827;">Email:</strong>
                ${email}
              </p>

              <p style="margin:0 0 12px;font-size:14px;">
                <strong style="color:#111827;">Phone:</strong>
                ${phone}
              </p>

              <p style="margin:0 0 18px;font-size:14px;">
                <strong style="color:#111827;">Subject:</strong>
                ${subject}
              </p>

              <p style="margin:0 0 8px;font-size:14px;">
                <strong style="color:#111827;">Message:</strong>
              </p>

              <!-- MESSAGE BOX -->
              <div style="
                background:#eff6ff;
                border-left:5px solid #1e3a8a;
                border-radius:7px;
                padding:18px 20px;
                color:#374151;
                font-size:14px;
                line-height:1.7;
              ">
                ${message}
              </div>

              <br />

              <!-- REPLY BUTTON -->
              <a
                href="mailto:${email}"
                style="
                  display:inline-block;
                  background:#dc2626;
                  color:#ffffff;
                  text-decoration:none;
                  padding:12px 25px;
                  border-radius:6px;
                  font-size:14px;
                  font-weight:700;
                "
              >
                Reply to ${name}
              </a>

            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="
              background:#0f172a;
              padding:18px 30px;
              text-align:center;
            ">

              <p style="
                margin:0;
                color:#ffffff;
                font-size:13px;
                font-weight:600;
              ">
                News Tooth
              </p>

              <p style="
                margin:6px 0 0;
                color:#94a3b8;
                font-size:12px;
              ">
                This email was generated from the News Tooth contact form.
              </p>

            </td>
          </tr>

        </table>

      </td>
    </tr>

  </table>

</body>
</html>
`,
            });
        } catch (emailError) {
            console.error(
                "CONTACT EMAIL ERROR:",
                emailError.message
            );
        }

        return res.status(200).json({
            success: true,
            message: "Message sent successfully",
        });

    } catch (error) {
        console.error("CONTACT MESSAGE ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to send message",
        });
    }
};