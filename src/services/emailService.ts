import { BrevoClient } from "@getbrevo/brevo";

const brevo = new BrevoClient({
    apiKey: process.env.BREVO_API_KEY!
});

async function sendVerificationEmail(email: string, code: string) {
    try {
        await brevo.transactionalEmails.sendTransacEmail({
            sender: {
                name: "Chatzo",
                email: "colbalchiniteo@gmail.com"
            },
            to: [
                {
                    email
                }
            ],
            subject: "Verifica il tuo account Chatzo",
            textContent: `Il tuo codice di verifica è ${code}`
        });

        console.log(`Verification email sent to ${email}`);
    } catch (error) {
        console.error("Brevo error:", error);
        throw new Error("Failed to send verification email");
    }
}

export default {
    sendVerificationEmail
};