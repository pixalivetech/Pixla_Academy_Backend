import express from "express";
import nodemailer from "nodemailer";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

app.post("/send-mail", async (req, res) => {
  const {
    firstName,
    lastName,
    email,
    program,
    message,
    mode,
    company,
    phone,
  } = req.body;

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MY_EMAIL,
        pass: process.env.MY_PASSWORD, // Gmail App Password if 2FA enabled
      },
    });

    const emailBody = `
Name: ${firstName || ""} ${lastName || ""}
Email: ${email || "N/A"}
Company: ${company || "N/A"}
Phone: ${phone || "N/A"}
Program: ${program || "N/A"}
Mode: ${mode || "N/A"}
Message: ${message || "N/A"}
    `;

    await transporter.sendMail({
      from: `"Form Submission" <${process.env.MY_EMAIL}>`,
      to: process.env.MY_EMAIL, // all submissions go here
      subject: `New Submission - ${program || "General Inquiry"}`,
      text: emailBody,
    });

    res.json({ success: true, message: "Mail sent successfully ✅" });
  } catch (error) {
    console.error("Mail error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(5000, () =>
  console.log("🚀 Server running on http://localhost:5000")
);
