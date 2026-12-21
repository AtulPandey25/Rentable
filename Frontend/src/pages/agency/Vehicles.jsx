import { Link } from "react-router";
import { Plus, Pencil, ImageOff, CarFront } from "lucide-react";
import Button from "../../components/ui/Button.jsx";
import Plate from "../../components/ui/Plate.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import VehicleArt from "../../components/ui/VehicleArt.jsx";
import { PageHeader, Tabs, EmptyState, Notice } from "../../components/ui/Misc.jsx";
import { agencyVehicles } from "../../data/mock.js";
import { rupees } from "../../utils/format.js";

const TABS = [
    { value: "all", label: "All", to: "/agency/vehicles", count: 5 },
    { value: "ACTIVE", label: "Active", to: "/agency/vehicles?status=ACTIVE", count: 3 },
    { value: "INACTIVE", label: "Hidden", to: "/agency/vehicles?status=INACTIVE", count: 1 },
    { value: "BLOCKED", label: "Blocked", to: "/agency/vehicles?status=BLOCKED", count: 1 },
];

export default function Vehicles() {
    const list = agencyVehicles;

    return (
        <>
            <PageHeader
                title="Vehicles"
                description="Only active vehicles with at least one photo appear in search."
                actions={<Button to="/agency/vehicles/new" icon={Plus}>Add vehicle</Button>}
            />

            <Notice tone="error" className="mb-6" title="1 vehicle is blocked by Rentable">
                Hyundai Creta (MH12 RN 3052) was blocked after customer reports. Contact support to review it.
            </Notice>

            <Tabs items={TABS} active="all" />

            {list.length === 0 ? (
                <div className="mt-6">
                    <EmptyState icon={CarFront} title="Add your first vehicle" text="Add its details, rates and a few photos. It goes live as soon as you mark it active." action={<Button to="/agency/vehicles/new" icon={Plus}>Add vehicle</Button>} />
                </div>
            ) : (
                <ul className="mt-4 grid gap-4 md:grid-cols-2">
                    {list.map((v) => (
                        <li key={v.id} className="flex gap-4 rounded-panel border-2 border-kerb bg-paper p-4">
                            <div className="w-28 shrink-0 sm:w-36">
                                <VehicleArt type={v.type} rounded="rounded-field" />
                            </div>
                            <div className="flex min-w-0 flex-1 flex-col">
                                <div className="flex items-start justify-between gap-2">
                                    <Plate size="sm">{v.registrationNumber}</Plate>
                                    <StatusBadge status={v.status} />
                                </div>
                                <h2 className="mt-2 truncate text-lg font-bold">{v.brand} {v.model}</h2>
                                <p className="tabular text-[15px] text-muted">
                                    {rupees(v.dailyRate)} a day{v.hourlyRate ? `, ${rupees(v.hourlyRate)} an hour` : ""}
                                </p>
                                <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                                    <p className="text-sm text-muted">
                                        {v.images === 0 ? (
                                            <span className="inline-flex items-center gap-1.5 font-semibold text-stop"><ImageOff size={14} aria-hidden="true" />No photos</span>
                                        ) : (
                                            `${v.images} photos, ${v.upcomingBookings} upcoming`
                                        )}
                                    </p>
                                    <Button size="sm" variant="outline" icon={Pencil} to={`/agency/vehicles/${v.id}/edit`}>Edit</Button>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
}
