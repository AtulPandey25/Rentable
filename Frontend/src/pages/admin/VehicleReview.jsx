import { Flag } from "lucide-react";
import Button from "../../components/ui/Button.jsx";
import Plate from "../../components/ui/Plate.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import VehicleArt from "../../components/ui/VehicleArt.jsx";
import { Input } from "../../components/ui/Field.jsx";
import { PageHeader, Tabs, Pagination } from "../../components/ui/Misc.jsx";
import { adminVehicles } from "../../data/mock.js";
import { rupees } from "../../utils/format.js";

const TABS = [
    { value: "all", label: "All", to: "/admin/vehicles", count: 6 },
    { value: "reported", label: "Reported", to: "/admin/vehicles?reported=true", count: 2 },
    { value: "BLOCKED", label: "Blocked", to: "/admin/vehicles?status=BLOCKED", count: 1 },
];

export default function VehicleReview() {
    return (
        <>
            <PageHeader title="Vehicle review" description="Block a listing to remove it from search across the platform. The agency is told it was blocked." />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Tabs items={TABS} active="all" />
                <Input type="search" placeholder="Registration or model" aria-label="Search vehicles" className="h-10 sm:w-64" />
            </div>

            <ul className="mt-4 divide-y-2 divide-kerb-soft rounded-panel border-2 border-kerb bg-paper">
                {adminVehicles.map((v) => (
                    <li key={v.id} className="grid items-center gap-4 p-4 sm:grid-cols-[96px_1fr_auto] sm:p-5">
                        <div className="w-24"><VehicleArt type={v.type} rounded="rounded-field" /></div>
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <Plate size="sm">{v.registrationNumber}</Plate>
                                <StatusBadge status={v.status} />
                                {v.reports > 0 && (
                                    <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-stop-soft px-3 text-[13px] font-semibold text-stop">
                                        <Flag size={13} aria-hidden="true" />{v.reports} report{v.reports > 1 ? "s" : ""}
                                    </span>
                                )}
                            </div>
                            <p className="mt-2 font-semibold">{v.brand} {v.model} <span className="font-normal text-muted">({v.year})</span></p>
                            <p className="text-sm text-muted">{v.agency.name}, {rupees(v.dailyRate)} a day</p>
                        </div>
                        <div className="flex gap-2 sm:justify-end">
                            <Button variant="ghost" size="sm" to={`/admin/vehicles/${v.id}`}>Review</Button>
                            {v.status === "BLOCKED"
                                ? <Button variant="outline" size="sm">Unblock</Button>
                                : <Button variant="danger" size="sm">Block</Button>}
                        </div>
                    </li>
                ))}
            </ul>
            <Pagination page={1} totalPages={1} total={6} label="vehicles" />
        </>
    );
}
