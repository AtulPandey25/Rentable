import { Lock, KeyRound } from "lucide-react";
import AuthShell from "./AuthShell.jsx";
import Button from "../../components/ui/Button.jsx";
import { Field, Input } from "../../components/ui/Field.jsx";
import { Notice } from "../../components/ui/Misc.jsx";

// Also the forced first-login step for new agents (mustChangePassword).
export default function ChangePassword() {
    const firstLogin = true;

    return (
        <AuthShell title="Change your password" description="Use something you don't use anywhere else.">
            {firstLogin && (
                <Notice tone="warning" icon={KeyRound} title="Set your own password to continue" className="mb-6">
                    Your account was created with a temporary password.
                </Notice>
            )}
            <form className="flex flex-col gap-5" aria-label="Change password">
                <Field label="Current password" htmlFor="currentPassword">
                    <Input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" icon={Lock} />
                </Field>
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
