import express from "express";
import nodemailer from "nodemailer";
import cors from "cors";
import dotenv from "dotenv";
 
dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
 
function parseKeyValueMessage(msg) {
  const parsed = {};
  if (!msg || typeof msg !== "string") return parsed;
  const lines = msg.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  for (const line of lines) {
    const idx = line.indexOf(":");
    if (idx > -1) {
      const key = line.slice(0, idx).trim();
      const val = line.slice(idx + 1).trim();
      if (key && val) parsed[key] = val;
    }
  }
  return parsed;
}
 
app.post("/send-mail", async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      program,
      message,
      mode,
      company,
      phone,
      franchiseModel,
      reason
    } = req.body;
 
    const parsedPairs = parseKeyValueMessage(message);
 
    const fields = {};
    if (firstName) fields["First Name"] = firstName;
    if (lastName) fields["Last Name"] = lastName;
    if (email) fields["Email"] = email;
    if (company) fields["Company"] = company;
    if (phone) fields["Phone"] = phone;
    if (mode) fields["Mode"] = mode;
    if (franchiseModel) fields["Franchise Model"] = franchiseModel;
    if (reason) fields["Reason"] = reason;
 
    Object.entries(parsedPairs).forEach(([k, v]) => {
      if (v && v.trim()) fields[k] = v;
    });
 
    if (Object.keys(parsedPairs).length === 0 && !fields["Franchise Model"]) {
      if (program) fields["Program"] = program;
      if (message) fields["Message"] = message;
    }
 
    const emailBody = Object.entries(fields)
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");
 
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MY_EMAIL,
        pass: process.env.MY_PASSWORD,
      },
    });
 
    await transporter.sendMail({
      from: `"Form Submission" <${process.env.MY_EMAIL}>`,
      to: process.env.MY_EMAIL,
      subject: `New Submission${program ? ` - ${program}` : ""}`,
      text: emailBody || "No data provided.",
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
 
 