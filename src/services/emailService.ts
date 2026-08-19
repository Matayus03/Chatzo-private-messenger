import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendVerificationEmail(email: string, code: string) {
    const { data, error } = await resend.emails.send({
        from: "Chatzo <onboarding@resend.dev>",
        to: email,
        subject: "Verifica il tuo account Chatzo",
        text: `Il tuo codice di verifica è ${code}`
    });

    if (error) {
        console.error("Resend error:", error);
        throw new Error("Failed to send verification email");
    }

    console.log("Verification email sent:", data?.id);
}

export default {
    sendVerificationEmail
};