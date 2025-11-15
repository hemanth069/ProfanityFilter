// server.js
const express = require("express");
const nodemailer = require("nodemailer");
const app = express();
app.use(express.json());

app.post("/send-email", async (req, res) => {
  const { encryptedData, recipientEmail } = req.body;

  const transporter = nodemailer.createTransport({
    service: "Gmail",
    auth: {
      user: "tilakvardhan2004@gmail.com",
      pass: "misr wcgu atet cqyk", 
    },
  });

  await transporter.sendMail({
    from: '"Profanity Monitor" <tilakvardhan2004@gmail.com>',
    to: recipientEmail,
    subject: "Encrypted Profanity Logs",
    text: "Attached is the encrypted log file.",
    attachments: [
      {
        filename: "obscene_word_logs_encrypted.json",
        content: JSON.stringify(encryptedData, null, 2),
      },
    ],
  });

  res.json({ success: true });
});

app.listen(3000, () => console.log("Server running on port 3000"));