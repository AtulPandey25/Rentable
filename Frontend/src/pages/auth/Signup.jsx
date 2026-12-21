import { Link } from "react-router";
import { Mail, Lock, UserRound } from "lucide-react";
import AuthShell from "./AuthShell.jsx";
import Button from "../../components/ui/Button.jsx";
import { Field, Input } from "../../components/ui/Field.jsx";

export default function Signup() {
    return (
        <AuthShell
            title="Create your account"
            description="Book vehicles, track deliveries and manage refunds in one place."
            footer={<>Already have an account? <Link to="/login" className="font-semibold text-asphalt underline underline-offset-4">Log in</Link></>}
        >
            <form className="flex flex-col gap-5" aria-label="Create account">
                <Field label="Full name" htmlFor="name">
                    <Input id="name" name="name" autoComplete="name" icon={UserRound} placeholder="As on your driving licence" />
                </Field>
                <Field label="Email" htmlFor="email">
                    <Input id="email" name="email" type="email" autoComplete="email" icon={Mail} placeholder="you@example.com" />
                </Field>
                <Field label="Password" htmlFor="password" hint="At least 8 characters.">
                    <Input id="password" name="password" type="password" autoComplete="new-password" icon={Lock} minLength={8} />
                </Field>
                <Button type="submit" variant="dark" size="lg" full>Create account</Button>
                <p className="text-center text-sm text-muted">
                    Agency staff accounts are created by Rentable. Ask your agency admin for your login.
                </p>
            </form>
        </AuthShell>
    );
}
