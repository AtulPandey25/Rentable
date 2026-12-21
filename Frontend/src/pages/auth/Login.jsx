import { Link } from "react-router";
import { Mail, Lock, CircleAlert } from "lucide-react";
import AuthShell from "./AuthShell.jsx";
import Button from "../../components/ui/Button.jsx";
import { Field, Input } from "../../components/ui/Field.jsx";
import { Notice } from "../../components/ui/Misc.jsx";

export default function Login() {
    return (
        <AuthShell
            title="Log in"
            description="Customers, agency staff and admins all log in here."
            footer={<>New to Rentable? <Link to="/signup" className="font-semibold text-asphalt underline underline-offset-4">Create an account</Link></>}
        >
            {/* Shown on a 401 from POST /auth/login */}
            <Notice tone="error" icon={CircleAlert} className="mb-6 hidden">
                That email and password don't match. Check both and try again.
            </Notice>

            <form className="flex flex-col gap-5" aria-label="Log in">
                <Field label="Email" htmlFor="email">
                    <Input id="email" name="email" type="email" autoComplete="email" icon={Mail} placeholder="you@example.com" />
                </Field>
                <Field label="Password" htmlFor="password">
                    <Input id="password" name="password" type="password" autoComplete="current-password" icon={Lock} />
                </Field>
                <Link to="/forgot-password" className="-mt-2 self-end text-[15px] font-semibold text-asphalt underline underline-offset-4">Forgot password?</Link>
                <Button type="submit" variant="dark" size="lg" full>Log in</Button>
            </form>
        </AuthShell>
    );
}
