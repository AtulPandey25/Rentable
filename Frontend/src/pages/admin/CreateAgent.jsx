import { Mail, UserRound, Lock, Copy } from "lucide-react";
import Button from "../../components/ui/Button.jsx";
import { Field, Input } from "../../components/ui/Field.jsx";
import { PageHeader, Panel, Notice } from "../../components/ui/Misc.jsx";

export default function CreateAgent() {
    const created = null; // e.g. { id, email } after POST /auth/admin/agents

    return (
        <div className="max-w-2xl">
            <PageHeader title="Create an agent account" description="Agents are agency staff. They set their own password the first time they log in." />

            {created && (
                <Notice tone="success" title="Agent account created" className="mb-6">
                    Share the email and temporary password with them, then add their user ID to an agency.
                </Notice>
            )}

            <Panel className="bg-paper p-5 sm:p-7">
                <form className="flex flex-col gap-5" aria-label="Create agent">
                    <Field label="Full name" htmlFor="name"><Input id="name" name="name" icon={UserRound} placeholder="Meera Iyer" /></Field>
                    <Field label="Work email" htmlFor="email"><Input id="email" name="email" type="email" icon={Mail} placeholder="meera@agency.in" /></Field>
                    <Field label="Temporary password" htmlFor="password" hint="At least 8 characters. They'll be asked to change it.">
                        <Input id="password" name="password" type="text" icon={Lock} autoComplete="off" />
                    </Field>
                    <div className="flex flex-wrap justify-end gap-2">
                        <Button variant="ghost" to="/admin">Cancel</Button>
                        <Button type="submit" variant="dark">Create agent</Button>
                    </div>
                </form>
            </Panel>

            <Panel tone="soft" className="mt-6 flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                    <p className="font-semibold">New agent's user ID</p>
                    <p className="tabular text-sm text-asphalt-soft">Appears here after you create the account</p>
                </div>
                <Button variant="outline" size="sm" icon={Copy} disabled>Copy ID</Button>
            </Panel>
        </div>
    );
}
