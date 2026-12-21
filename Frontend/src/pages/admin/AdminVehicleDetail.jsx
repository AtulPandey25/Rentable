import { Flag, Trash2, Phone, Store, CalendarDays, ExternalLink, ImageOff } from "lucide-react";
import Button from "../../components/ui/Button.jsx";
import Plate from "../../components/ui/Plate.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import VehicleArt from "../../components/ui/VehicleArt.jsx";
import { Field, Textarea } from "../../components/ui/Field.jsx";
import { PageHeader, Panel, InfoRow, Dialog, EmptyState } from "../../components/ui/Misc.jsx";
import { adminVehicleDetail } from "../../data/mock.js";
import { rupees, formatDate, formatDateTime } from "../../utils/format.js";

const RATES = [
    ["Per hour", "hourlyRate"],
    ["Per day", "dailyRate"],
    ["Per week", "weeklyRate"],
    ["Per month", "monthlyRate"],
];

export default function AdminVehicleDetail() {
    const v = adminVehicleDetail;
    const isBlocked = v.status === "BLOCKED";

    return (
        <>
            <PageHeader
                title={`${v.brand} ${v.model}`}
                back={{ to: "/admin/vehicles", label: "Vehicle review" }}
                actions={
                    <>
                        <Button variant="ghost" icon={ExternalLink} to={`/vehicles/${v.id}`}>View listing</Button>
                        {isBlocked
                            ? <Button variant="dark">Unblock vehicle</Button>
                            : <Button variant="danger">Block vehicle</Button>}
                    </>
                }
            >
                <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Plate size="md">{v.registrationNumber}</Plate>
                    <StatusBadge status={v.status} />
                    {v.reports > 0 && (
                        <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-stop-soft px-3 text-[13px] font-semibold text-stop">
                            <Flag size={13} aria-hidden="true" />{v.reports} report{v.reports > 1 ? "s" : ""}
                        </span>
                    )}
                </div>
            </PageHeader>

            {isBlocked && (
                <Panel tone="soft" className="mb-6 p-5 sm:p-6">
                    <h2 className="text-lg font-bold">Hidden from search</h2>
                    <p className="mt-1 max-w-[70ch] text-[15px] text-asphalt-soft">
                        Customers can't find or book this vehicle. Bookings made before it was blocked stay as they are. Unblock it once the agency has fixed the listing.
                    </p>
                </Panel>
            )}

            <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                <div className="flex flex-col gap-6">
                    {/* ===== Photos ===== */}
                    <Panel className="bg-paper p-5 sm:p-6">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h2 className="text-lg font-bold">Photos</h2>
                            <p className="text-sm text-muted">{v.images.length} of 10</p>
                        </div>
                        <p className="mt-1 text-[15px] text-muted">Delete a photo that breaks the listing rules. The agency can upload a new one.</p>

                        {v.images.length > 0 ? (
                            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                {v.images.map((img, i) => (
                                    <li key={img.id} className="relative">
                                        <VehicleArt type={v.type} src={img.url} alt={`Photo ${i + 1} of ${v.brand} ${v.model}`} rounded="rounded-field" />
                                        {img.isCover && (
                                            <span className="absolute left-2 top-2 rounded-full bg-asphalt px-2.5 py-0.5 text-xs font-semibold text-plate">Cover</span>
                                        )}
                                        <button
                                            type="button"
                                            className="absolute right-2 top-2 flex size-9 items-center justify-center rounded-full border-2 border-stop/20 bg-paper text-stop hover:border-stop"
                                            aria-label={`Delete photo ${i + 1}`}
                                        >
                                            <Trash2 size={16} aria-hidden="true" />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="mt-4">
                                <EmptyState icon={ImageOff} title="No photos" text="This vehicle shows the placeholder in search." />
                            </div>
                        )}
                    </Panel>

                    {/* ===== Vehicle details ===== */}
                    <Panel className="bg-paper p-5 sm:p-6">
                        <h2 className="text-lg font-bold">Vehicle</h2>
                        <dl className="mt-2 divide-y-2 divide-kerb-soft text-[15px]">
                            <InfoRow label="Type">{v.type.charAt(0) + v.type.slice(1).toLowerCase()}</InfoRow>
                            <InfoRow label="Year">{v.year}</InfoRow>
                            <InfoRow label="Seats">{v.seats}</InfoRow>
                            <InfoRow label="Transmission">{v.transmission}</InfoRow>
                            <InfoRow label="Fuel">{v.fuel}</InfoRow>
                            <InfoRow label="Doorstep delivery">{v.deliveryAvailable ? "Offered" : "Not offered"}</InfoRow>
                            <InfoRow label="Listed on">{formatDate(v.createdAt)}</InfoRow>
                            <InfoRow label="Last changed">{formatDateTime(v.updatedAt)}</InfoRow>
                        </dl>

                        <h3 className="mt-6 font-bold">Rates</h3>
                        <div className="mt-3 grid grid-cols-2 overflow-hidden rounded-field border-2 border-asphalt sm:grid-cols-4">
                            {RATES.map(([label, key], i) => (
                                <div key={key} className={`p-3 ${i % 2 ? "border-l-2" : ""} ${i > 1 ? "border-t-2 sm:border-t-0" : ""} ${i === 2 ? "sm:border-l-2" : ""} border-asphalt`}>
                                    <p className="text-xs text-muted">{label}</p>
                                    <p className={`tabular mt-0.5 font-bold ${v[key] ? "" : "text-muted"}`}>{v[key] ? rupees(v[key]) : "Not offered"}</p>
                                </div>
                            ))}
                        </div>
                    </Panel>
                </div>

                <div className="flex flex-col gap-6">
                    {/* ===== Agency ===== */}
                    <Panel className="bg-paper p-5 sm:p-6">
                        <h2 className="text-lg font-bold">Agency</h2>
                        <dl className="mt-2 divide-y-2 divide-kerb-soft text-[15px]">
                            <InfoRow label={<span className="inline-flex items-center gap-2"><Store size={16} aria-hidden="true" />Name</span>}>{v.agency.name}</InfoRow>
                            <InfoRow label="Area">{v.agency.area}</InfoRow>
                            <InfoRow label={<span className="inline-flex items-center gap-2"><Phone size={16} aria-hidden="true" />Phone</span>}>{v.agency.contactPhone}</InfoRow>
                            <InfoRow label="Status"><StatusBadge status={v.agency.status} /></InfoRow>
                        </dl>
                        <Button variant="outline" size="sm" full className="mt-4" to={`/admin/agencies/${v.agency.id}`}>Open agency</Button>
                    </Panel>

                    {/* ===== Reports ===== */}
                    <Panel className="bg-paper p-5 sm:p-6">
                        <h2 className="text-lg font-bold">Reports</h2>
                        {v.reportList.length > 0 ? (
                            <ol className="mt-3 divide-y-2 divide-kerb-soft">
                                {v.reportList.map((r) => (
                                    <li key={r.id} className="py-3">
                                        <p className="font-medium">{r.reason}</p>
                                        <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted">
                                            <CalendarDays size={14} aria-hidden="true" />{formatDateTime(r.createdAt)}
                                        </p>
                                    </li>
                                ))}
                            </ol>
                        ) : (
                            <p className="mt-2 text-[15px] text-muted">Nobody has reported this vehicle.</p>
                        )}
                    </Panel>
                </div>
            </div>

            {/* Confirm before blocking. Set open from your state. */}
            <Dialog
                open={false}
                title={`Block ${v.brand} ${v.model}?`}
                footer={<><Button variant="ghost">Keep it listed</Button><Button variant="danger">Block vehicle</Button></>}
            >
                <p>It disappears from search right away. Existing bookings stay as they are.</p>
                <Field label="Reason for the agency" htmlFor="blockReason" optional className="mt-4 text-asphalt">
                    <Textarea id="blockReason" name="reason" placeholder="e.g. Photos show a different vehicle" />
                </Field>
            </Dialog>

            {/* Confirm before deleting a photo. Set open from your state. */}
            <Dialog
                open={false}
                title="Delete this photo?"
                footer={<><Button variant="ghost">Keep photo</Button><Button variant="danger" icon={Trash2}>Delete photo</Button></>}
            >
                The photo is removed from the listing and from storage. This can't be undone.
            </Dialog>
        </>
    );
}
