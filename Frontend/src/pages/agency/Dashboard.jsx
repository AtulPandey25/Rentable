import { Link } from "react-router";
import { Truck, Store, Phone, MapPin, ClipboardList } from "lucide-react";
import Button from "../../components/ui/Button.jsx";
import Plate from "../../components/ui/Plate.jsx";
import StatusBadge, { OverdueBadge } from "../../components/ui/StatusBadge.jsx";
import { Select } from "../../components/ui/Field.jsx";
import { PageHeader, Tabs, EmptyState, Pagination } from "../../components/ui/Misc.jsx";
import { nextAction } from "./nextAction.js";
import { agencyBookings } from "../../data/mock.js";
import { formatDate, formatTime, rupees } from "../../utils/format.js";

const SUMMARY = [
    ["Handovers today", 3],
    ["Out right now", 1],
    ["Returns due", 2],
    ["Overdue", 1],
];

const TABS = [
    { value: "all", label: "All", to: "/agency" },
    { value: "BOOKED", label: "To hand over", to: "/agency?status=BOOKED", count: 2 },
    { value: "OUT_FOR_DELIVERY", label: "On the road", to: "/agency?status=OUT_FOR_DELIVERY", count: 1 },
    { value: "DELIVERED", label: "With customer", to: "/agency?status=DELIVERED", count: 1 },
    { value: "RETURN_REQUESTED", label: "Return requested", to: "/agency?status=RETURN_REQUESTED", count: 1 },
    { value: "overdue", label: "Overdue", to: "/agency?overdue=true", count: 1 },
    { value: "RETURNED", label: "Completed", to: "/agency?status=RETURNED" },
];

export default function Dashboard() {
    const bookings = agencyBookings;

    return (
        <>
            <PageHeader
                title="Bookings"
                description="Mon 22 Dec. Paid bookings only, next handover first."
                actions={
                    <Select name="fulfilment" defaultValue="" className="h-11 w-44 bg-paper" aria-label="Handover type">
                        <option value="">All handovers</option>
                        <option value="DELIVERY">Delivery</option>
                        <option value="PICKUP">Pickup</option>
                    </Select>
                }
            />

            <dl className="mb-8 grid grid-cols-2 gap-0.5 overflow-hidden rounded-panel border-2 border-asphalt bg-asphalt md:grid-cols-4">
                {SUMMARY.map(([label, value]) => (
                    <div key={label} className={`p-4 sm:p-5 ${label === "Overdue" && value > 0 ? "bg-stop-soft" : "bg-paper"}`}>
                        <dt className="text-sm text-muted">{label}</dt>
                        <dd className={`tabular mt-1 text-3xl font-extrabold ${label === "Overdue" && value > 0 ? "text-stop" : ""}`}>{value}</dd>
                    </div>
                ))}
            </dl>

            <Tabs items={TABS} active="all" />

            {bookings.length === 0 ? (
                <div className="mt-6">
                    <EmptyState icon={ClipboardList} title="Nothing here" text="New paid bookings appear here as soon as the customer pays." />
                </div>
            ) : (
                <div className="mt-4 overflow-hidden rounded-panel border-2 border-kerb bg-paper">
                    {/* Desktop table */}
                    <table className="hidden w-full text-left text-[15px] md:table">
                        <thead className="border-b-2 border-kerb bg-kerb-soft text-sm text-muted">
                            <tr>
                                <th scope="col" className="px-5 py-3 font-semibold">Vehicle</th>
                                <th scope="col" className="px-5 py-3 font-semibold">Customer</th>
                                <th scope="col" className="px-5 py-3 font-semibold">Rental</th>
                                <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                                <th scope="col" className="px-5 py-3"><span className="sr-only">Next step</span></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y-2 divide-kerb-soft">
                            {bookings.map((b) => {
                                const next = nextAction(b);
                                return (
                                    <tr key={b.id} className={b.overdue ? "bg-stop-soft/40" : "hover:bg-plate-soft/40"}>
                                        <td className="px-5 py-4">
                                            <Link to={`/agency/bookings/${b.id}`} className="group block">
                                                <Plate size="sm">{b.vehicle.registrationNumber}</Plate>
                                                <span className="mt-1.5 block font-semibold group-hover:underline">{b.vehicle.brand} {b.vehicle.model}</span>
                                            </Link>
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="font-semibold">{b.customerName}</p>
                                            {b.contactPhone && <p className="text-sm text-muted">{b.contactPhone}</p>}
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="tabular">{formatDate(b.startAt)}, {formatTime(b.startAt)}</p>
                                            <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-muted">
                                                {b.fulfilment === "DELIVERY" ? <Truck size={14} aria-hidden="true" /> : <Store size={14} aria-hidden="true" />}
                                                {b.fulfilment === "DELIVERY" ? b.delivery?.address : "Pickup at agency"}
                                            </p>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex flex-wrap gap-1.5">
                                                <StatusBadge status={b.status} />
                                                {b.overdue && <OverdueBadge />}
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            {next && <Button size="sm" variant={b.overdue ? "dark" : "primary"}>{next.label}</Button>}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>

                    {/* Mobile list */}
                    <ul className="divide-y-2 divide-kerb-soft md:hidden">
                        {bookings.map((b) => {
                            const next = nextAction(b);
                            return (
                                <li key={b.id} className={`p-4 ${b.overdue ? "bg-stop-soft/40" : ""}`}>
                                    <div className="flex items-start justify-between gap-3">
                                        <Link to={`/agency/bookings/${b.id}`}>
                                            <Plate size="sm">{b.vehicle.registrationNumber}</Plate>
                                            <span className="mt-1.5 block font-semibold">{b.vehicle.brand} {b.vehicle.model}</span>
                                        </Link>
                                        <StatusBadge status={b.status} />
                                    </div>
                                    <p className="mt-3 text-[15px]">{b.customerName}, {formatDate(b.startAt)} {formatTime(b.startAt)}</p>
                                    <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
                                        {b.fulfilment === "DELIVERY" ? <MapPin size={14} aria-hidden="true" /> : <Store size={14} aria-hidden="true" />}
                                        {b.fulfilment === "DELIVERY" ? b.delivery?.address : "Pickup at agency"}
                                    </p>
                                    <div className="mt-3 flex gap-2">
                                        {next && <Button size="sm" variant={b.overdue ? "dark" : "primary"} className="flex-1">{next.label}</Button>}
                                        {b.contactPhone && <Button size="sm" variant="outline" icon={Phone} href={`tel:${b.contactPhone.replace(/\s/g, "")}`} aria-label={`Call ${b.customerName}`} />}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
            <Pagination page={1} totalPages={2} total={26} label="bookings" />
        </>
    );
}
