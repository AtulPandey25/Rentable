import { Upload, MapPin, Mail, Phone } from "lucide-react";
import Button from "../../components/ui/Button.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import { Field, Input } from "../../components/ui/Field.jsx";
import { PageHeader, Panel, Notice } from "../../components/ui/Misc.jsx";
import { agencies, members } from "../../data/mock.js";
import { formatDate } from "../../utils/format.js";

export default function AgencyProfile() {
    const agency = agencies[0];

    return (
        <>
            <PageHeader title="Agency profile" description="How customers see your agency. Contact details and address are changed by Rentable support." />

            <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
                <div className="flex flex-col gap-6">
                    <Panel className="bg-paper p-5 sm:p-7">
                        <h2 className="text-lg font-bold">Logo</h2>
                        <div className="mt-4 flex flex-wrap items-center gap-5">
                            <span className="flex size-24 items-center justify-center rounded-full border-2 border-asphalt bg-plate text-3xl font-extrabold">DS</span>
                            <div className="flex flex-col gap-2">
                                <label htmlFor="logo" className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-asphalt px-5 font-semibold hover:bg-plate-soft">
                                    <Upload size={17} aria-hidden="true" />Upload new logo
                                    <input id="logo" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" />
                                </label>
                                <button type="button" className="text-left text-sm font-semibold text-stop underline underline-offset-4">Remove logo</button>
                            </div>
                        </div>
                        <p className="mt-3 text-sm text-muted">Square image, at least 256 × 256 px, up to 5 MB.</p>
                    </Panel>

                    <Panel className="bg-paper p-5 sm:p-7">
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="text-lg font-bold">Details</h2>
                            <StatusBadge status={agency.status} />
                        </div>
                        <div className="mt-5 grid gap-5 sm:grid-cols-2">
                            <Field label="Agency name" htmlFor="name" className="sm:col-span-2"><Input id="name" defaultValue={agency.name} readOnly className="bg-kerb-soft" /></Field>
                            <Field label="Email" htmlFor="contactEmail"><Input id="contactEmail" icon={Mail} defaultValue={agency.contactEmail} readOnly className="bg-kerb-soft" /></Field>
                            <Field label="Phone" htmlFor="contactPhone"><Input id="contactPhone" icon={Phone} defaultValue={agency.contactPhone} readOnly className="bg-kerb-soft" /></Field>
                            <Field label="Address" htmlFor="address" className="sm:col-span-2" hint="Customers' distance is measured from this address.">
                                <Input id="address" icon={MapPin} defaultValue={agency.address} readOnly className="bg-kerb-soft" />
                            </Field>
                        </div>
                        <Notice tone="info" className="mt-5">Need to change these? Email partners@rentable.in from your registered address.</Notice>
                    </Panel>
                </div>

                <Panel className="self-start bg-paper p-5">
                    <h2 className="text-lg font-bold">Team</h2>
                    <p className="mt-1 text-[15px] text-muted">Everyone here can manage bookings and vehicles.</p>
                    <ul className="mt-4 divide-y-2 divide-kerb-soft">
                        {members.map((m) => (
                            <li key={m.userId} className="flex items-center gap-3 py-3">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-kerb-soft font-bold">
                                    {m.name.split(" ").map((p) => p[0]).join("")}
                                </span>
                                <div className="min-w-0">
                                    <p className="truncate font-semibold">{m.name}</p>
                                    <p className="truncate text-sm text-muted">Joined {formatDate(m.addedAt)}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                    <Button variant="outline" size="sm" href="mailto:partners@rentable.in" full className="mt-3">Request a new team member</Button>
                </Panel>
            </div>
        </>
    );
}
