import nodemailer from "nodemailer";

// Create reusable transporter
export const createTransporter = () => {
  const config = {
    auth: {
      user: process.env.EMAIL_HOST_USERNAME,
      pass: process.env.EMAIL_HOST_PASSWORD
    }
  };

  // If using a service like Gmail, let nodemailer handle the host/port
  if (process.env.EMAIL_SERVICE) {
    config.service = process.env.EMAIL_SERVICE;
  } else {
    // Otherwise use explicit host/port settings
    config.host = process.env.EMAIL_HOST;
    config.port = process.env.EMAIL_PORT;
    config.secure = process.env.EMAIL_HOST_SECURE === "true"; // convert string to boolean
  }

  return nodemailer.createTransport(config);
};

// Generic send email function
export const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.EMAIL_HOST_USERNAME || !process.env.EMAIL_HOST_PASSWORD) {
    throw new Error('Email configuration missing: EMAIL_HOST_USERNAME or EMAIL_HOST_PASSWORD not set');
  }

  const transporter = createTransporter();

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_HOST_USERNAME,
      to,
      subject,
      html
    });

    console.log(`Email sent to ${to}`);
  } catch (err) {
    console.error('Email sending error:', {
      message: err.message,
      code: err.code,
      command: err.command,
      response: err.response
    });
    throw err;
  }
};
