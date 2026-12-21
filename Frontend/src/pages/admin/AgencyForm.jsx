import { Mail, Phone, MapPin, UserRound } from "lucide-react";
import Button from "../../components/ui/Button.jsx";
import { Field, Input, Textarea } from "../../components/ui/Field.jsx";
import { PageHeader, Panel, Notice } from "../../components/ui/Misc.jsx";

export default function AgencyForm() {
    return (
        <>
            <PageHeader title="Create an agency" back={{ to: "/admin", label: "Agencies" }} description="The agency goes live with its first staff member. Vehicles are added by the staff." />

            <form className="grid gap-6 lg:grid-cols-[1fr_320px]" aria-label="Create agency">
                <Panel className="flex flex-col gap-5 bg-paper p-5 sm:p-7">
                    <Field label="Agency name" htmlFor="name"><Input id="name" name="name" placeholder="Deccan Self Drive" /></Field>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field label="Contact email" htmlFor="contactEmail"><Input id="contactEmail" name="contactEmail" type="email" icon={Mail} placeholder="desk@agency.in" /></Field>
                        <Field label="Contact phone" htmlFor="contactPhone"><Input id="contactPhone" name="contactPhone" type="tel" icon={Phone} placeholder="+91 98220 41177" /></Field>
                    </div>
                    <Field label="Address" htmlFor="address" hint="We look up the exact location from this address. Customers see distances from here.">
                        <Textarea id="address" name="address" rows={2} placeholder="Plot 18, Paud Road, Kothrud, Pune 411038" />
                    </Field>
                    <details className="rounded-field bg-kerb-soft p-4">
                        <summary className="cursor-pointer font-semibold">Set the location by coordinates instead</summary>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <Field label="Latitude" htmlFor="latitude"><Input id="latitude" name="latitude" inputMode="decimal" icon={MapPin} placeholder="18.5074" /></Field>
                            <Field label="Longitude" htmlFor="longitude"><Input id="longitude" name="longitude" inputMode="decimal" icon={MapPin} placeholder="73.8077" /></Field>
                        </div>
                    </details>
                </Panel>

                <div className="flex flex-col gap-4">
                    <Panel tone="soft" className="p-5">
                        <h2 className="text-lg font-bold">First staff member</h2>
                        <p className="mt-1 text-[15px] text-asphalt-soft">An agency always has at least one member. Create the agent account first if needed.</p>
                        <Field label="Agent user ID" htmlFor="firstMemberUserId" className="mt-4">
                            <Input id="firstMemberUserId" name="firstMemberUserId" icon={UserRound} placeholder="Paste the agent's user ID" />
                        </Field>
                        <Button variant="ghost" size="sm" to="/admin/agents/new" className="mt-2 -ml-3">Create an agent account</Button>
                    </Panel>
                    <Notice tone="warning" className="hidden" title="This agent already belongs to an agency">An agent can be a member of only one agency.</Notice>
                    <Button type="submit" variant="dark" size="lg" full>Create agency</Button>
                </div>
            </form>
        </>
    );
}
