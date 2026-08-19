import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
    }
});

transporter.verify((error, success) => {
    if (error) {
        console.error("SMTP connection error:", error);
    } else {
        console.log("SMTP server ready");
    }
});

async function sendVerificationEmail(email: string, code: string) {
    await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: email,
        subject: "Verifica il tuo account",
        text: `Il tuo codice di verifica è ${code}`
    });
}

export default {
    sendVerificationEmail
}