import "dotenv/config";
import nodemailer from "nodemailer";

export const sendOTP = async (email, otp) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    console.log("EMAIL_USER:", process.env.EMAIL_USER);
    console.log("EMAIL_PASS:", process.env.EMAIL_PASS ? "FOUND" : "NOT FOUND");

    const info = await transporter.sendMail({
      from: `"YourTube" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "YourTube Login Verification",
      html: `
        <div style="font-family:Arial">
          <h2>YourTube Login Verification</h2>
          <p>Your OTP is:</p>
          <h1 style="color:red">${otp}</h1>
          <p>This OTP is valid for 5 minutes.</p>
        </div>
      `,
    });

    console.log("OTP Sent:", info.response);
  } catch (error) {
    console.error("OTP Mail Error:", error);
  }
};