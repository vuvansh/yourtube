import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export const sendPaymentMail = async (
  email,
  plan,
  paymentId
) => {
  await transporter.sendMail({
    from: process.env.EMAIL,
    to: email,
    subject: "YourTube Subscription Activated",
    html: `
      <h2>Payment Successful</h2>

      <p>Your subscription has been activated successfully.</p>

      <h3>Plan : ${plan}</h3>

      <h3>Payment ID : ${paymentId}</h3>

      <p>Thank you for purchasing YourTube Premium.</p>
    `,
  });
};