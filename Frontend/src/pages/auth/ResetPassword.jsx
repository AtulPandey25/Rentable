import { Link } from "react-router";
import { Lock, CircleAlert, CircleCheck } from "lucide-react";
import AuthShell from "./AuthShell.jsx";
import Button from "../../components/ui/Button.jsx";
import { Field, Input } from "../../components/ui/Field.jsx";
import { Notice } from "../../components/ui/Misc.jsx";

// Opened from the email link: /reset-password?token=...
// Send the token from the URL with the new password to POST /auth/reset-password.
export default function ResetPassword() {
    const view = "form"; // "form" | "invalid" (400 from the API) | "done"

    if (view === "done") {
        return (
            <AuthShell title="Password updated" description="You've been logged out on every device. Log in again with your new password.">
                <Notice tone="success" icon={CircleCheck} className="mb-6">Your new password is saved.</Notice>
                <Button variant="dark" size="lg" full to="/login">Log in</Button>
            </AuthShell>
        );
    }

    if (view === "invalid") {
        return (
            <AuthShell title="This link doesn't work" description="Reset links work once and expire after 30 minutes. Asking for a new link cancels the old one.">
                <Notice tone="error" icon={CircleAlert} className="mb-6">The link is invalid or has expired.</Notice>
                <Button variant="dark" size="lg" full to="/forgot-password">Send a new link</Button>
            </AuthShell>
        );
    }

    return (
        <AuthShell
            title="Set a new password"
            description="Use something you don't use anywhere else."
            footer={<>Changed your mind? <Link to="/login" className="font-semibold text-asphalt underline underline-offset-4">Back to log in</Link></>}
        >
            {/* Shown when the two passwords don't match, or on a 400 for a short password */}
            <Notice tone="error" icon={CircleAlert} className="mb-6 hidden">
                The passwords don't match.
            </Notice>

            <form className="flex flex-col gap-5" aria-label="Set a new password">
                <Field label="New password" htmlFor="newPassword" hint="At least 8 characters.">
                    <Input id="newPassword" name="newPassword" type="password" autoComplete="new-password" icon={Lock} minLength={8} />
                </Field>
                <Field label="Repeat new password" htmlFor="confirmPassword">
                    <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" icon={Lock} />
                </Field>
                <Button type="submit" variant="dark" size="lg" full>Save new password</Button>
            </form>
        </AuthShell>
    );
}
