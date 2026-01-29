import nodemailer from "nodemailer";

// Create reusable transporter
export const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: process.env.EMAIL_HOST_SECURE,// === "true", // ensure boolean
    service: process.env.EMAIL_SERVICE,
    auth: {
      user: process.env.EMAIL_HOST_USERNAME,
      pass: process.env.EMAIL_HOST_PASSWORD
    }
  });
};

// Generic send email function
export const sendEmail = async ({ to, subject, html }) => {
  const transporter = createTransporter();

  await transporter.sendMail({
    from: process.env.EMAIL_HOST_USERNAME,
    to,
    subject,
    html
  });

  console.log(`Email sent to ${to}`);
};
