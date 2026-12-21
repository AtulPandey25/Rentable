import { Mail, Phone, MapPin, UserPlus, Trash2, Pencil } from "lucide-react";
import Button from "../../components/ui/Button.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import { Field, Input } from "../../components/ui/Field.jsx";
import { PageHeader, Panel, InfoRow, Dialog } from "../../components/ui/Misc.jsx";
import { agencies, members } from "../../data/mock.js";
import { formatDate } from "../../utils/format.js";

export default function AdminAgencyDetail() {
    const a = agencies[0];
    const isActive = a.status === "ACTIVE";

    return (
        <>
            <PageHeader
                title={a.name}
                back={{ to: "/admin", label: "Agencies" }}
                actions={
                    <>
                        <Button variant="outline" icon={Pencil}>Edit details</Button>
                        {isActive ? <Button variant="danger">Suspend agency</Button> : <Button variant="dark">Reactivate agency</Button>}
                    </>
                }
            >
                <div className="mt-3"><StatusBadge status={a.status} /></div>
            </PageHeader>

            <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
                <Panel className="self-start bg-paper p-5 sm:p-6">
                    <h2 className="text-lg font-bold">Details</h2>
                    <dl className="mt-2 divide-y-2 divide-kerb-soft text-[15px]">
                        <InfoRow label={<span className="inline-flex items-center gap-2"><Mail size={16} aria-hidden="true" />Email</span>}>{a.contactEmail}</InfoRow>
                        <InfoRow label={<span className="inline-flex items-center gap-2"><Phone size={16} aria-hidden="true" />Phone</span>}>{a.contactPhone}</InfoRow>
                        <InfoRow label={<span className="inline-flex items-center gap-2"><MapPin size={16} aria-hidden="true" />Address</span>}><span className="block max-w-[26ch]">{a.address}</span></InfoRow>
                        <InfoRow label="Vehicles">{a.availableVehicles} listed</InfoRow>
                        <InfoRow label="Joined">{formatDate(a.createdAt)}</InfoRow>
                    </dl>
                </Panel>

                <Panel className="bg-paper p-5 sm:p-6">
                    <h2 className="text-lg font-bold">Staff</h2>
                    <p className="mt-1 text-[15px] text-muted">An agent belongs to one agency. The last member can't be removed.</p>
                    <ul className="mt-4 divide-y-2 divide-kerb-soft">
                        {members.map((m) => (
                            <li key={m.userId} className="flex items-center gap-3 py-3">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-plate font-bold">
                                    {m.name.split(" ").map((p) => p[0]).join("")}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold">{m.name}</p>
                                    <p className="truncate text-sm text-muted">{m.email}</p>
                                </div>
                                <button type="button" className="flex size-10 items-center justify-center rounded-full text-muted hover:bg-stop-soft hover:text-stop" aria-label={`Remove ${m.name}`}>
                                    <Trash2 size={17} aria-hidden="true" />
                                </button>
                            </li>
                        ))}
                    </ul>
                    <form className="mt-4 flex flex-col gap-3 border-t-2 border-kerb-soft pt-4 sm:flex-row sm:items-end" aria-label="Add staff member">
                        <Field label="Add an agent by user ID" htmlFor="userId" className="flex-1">
                            <Input id="userId" name="userId" placeholder="Agent user ID" />
                        </Field>
                        <Button type="submit" variant="dark" icon={UserPlus} className="h-12">Add</Button>
                    </form>
                </Panel>
            </div>

            {/* Confirm before suspending. Set open from your state. */}
            <Dialog
                open={false}
                title={`Suspend ${a.name}?`}
                footer={<><Button variant="ghost">Keep active</Button><Button variant="danger">Suspend agency</Button></>}
            >
                Its vehicles disappear from search right away. Existing bookings stay as they are, and staff can still finish them.
            </Dialog>
        </>
    );
}
