import { Link } from "react-router";
import { Mail, MailCheck } from "lucide-react";
import AuthShell from "./AuthShell.jsx";
import Button from "../../components/ui/Button.jsx";
import { Field, Input } from "../../components/ui/Field.jsx";
import { Notice } from "../../components/ui/Misc.jsx";

// POST /auth/forgot-password always answers the same, whether the email has an account or not.
export default function ForgotPassword() {
    const sent = false; // true after the request succeeds

    return (
        <AuthShell
            title="Forgot your password?"
            description="Enter the email you log in with and we'll send you a link to set a new one."
            footer={<>Remembered it? <Link to="/login" className="font-semibold text-asphalt underline underline-offset-4">Back to log in</Link></>}
        >
            {sent ? (
                <Notice tone="success" icon={MailCheck} title="Check your inbox">
                    If an account exists for that email, a reset link is on its way. It works for 30 minutes. Check spam if you don't see it.
                </Notice>
            ) : (
                <form className="flex flex-col gap-5" aria-label="Request a password reset">
                    <Field label="Email" htmlFor="email">
                        <Input id="email" name="email" type="email" autoComplete="email" icon={Mail} placeholder="you@example.com" />
                    </Field>
                    <Button type="submit" variant="dark" size="lg" full>Send reset link</Button>
                </form>
            )}
        </AuthShell>
    );
}
