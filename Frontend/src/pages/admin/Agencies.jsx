import { Link } from "react-router";
import { Plus, Building2 } from "lucide-react";
import Button from "../../components/ui/Button.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import { Input } from "../../components/ui/Field.jsx";
import { PageHeader, Tabs, EmptyState, Pagination } from "../../components/ui/Misc.jsx";
import { agencies } from "../../data/mock.js";
import { formatDate } from "../../utils/format.js";

const TABS = [
    { value: "all", label: "All", to: "/admin", count: 3 },
    { value: "ACTIVE", label: "Active", to: "/admin?status=ACTIVE", count: 2 },
    { value: "SUSPENDED", label: "Suspended", to: "/admin?status=SUSPENDED", count: 1 },
];

export default function Agencies() {
    return (
        <>
            <PageHeader
                title="Agencies"
                description="Every agency on the platform. Suspended agencies disappear from search but keep their bookings."
                actions={<Button to="/admin/agencies/new" icon={Plus}>Create agency</Button>}
            />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Tabs items={TABS} active="all" />
                <Input type="search" placeholder="Search by name or area" aria-label="Search agencies" className="h-10 sm:w-64" />
            </div>

            {agencies.length === 0 ? (
                <div className="mt-6"><EmptyState icon={Building2} title="No agencies yet" text="Create the first agency and assign its first staff member." action={<Button to="/admin/agencies/new" icon={Plus}>Create agency</Button>} /></div>
            ) : (
                <div className="mt-4 overflow-x-auto rounded-panel border-2 border-kerb bg-paper">
                    <table className="w-full min-w-[640px] text-left text-[15px]">
                        <thead className="border-b-2 border-kerb bg-kerb-soft text-sm text-muted">
                            <tr>
                                <th scope="col" className="px-5 py-3 font-semibold">Agency</th>
                                <th scope="col" className="px-5 py-3 font-semibold">Staff</th>
                                <th scope="col" className="px-5 py-3 font-semibold">Vehicles</th>
                                <th scope="col" className="px-5 py-3 font-semibold">Joined</th>
                                <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y-2 divide-kerb-soft">
                            {agencies.map((a) => (
                                <tr key={a.id} className="hover:bg-plate-soft/40">
                                    <td className="px-5 py-4">
                                        <Link to={`/admin/agencies/${a.id}`} className="font-semibold hover:underline">{a.name}</Link>
                                        <p className="text-sm text-muted">{a.area}</p>
                                    </td>
                                    <td className="tabular px-5 py-4">{a.members}</td>
                                    <td className="tabular px-5 py-4">{a.availableVehicles}</td>
                                    <td className="px-5 py-4 text-muted">{formatDate(a.createdAt)}</td>
                                    <td className="px-5 py-4"><StatusBadge status={a.status} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            <Pagination page={1} totalPages={1} total={3} label="agencies" />
        </>
    );
}
