import { NavLink, Outlet } from "react-router";
import {
    LayoutDashboard, CarFront, Store, Building2, UserPlus, ShieldAlert, LogOut, KeyRound,
} from "lucide-react";
import Logo from "../ui/Logo.jsx";

// Staff and admin work in a "console": a sidebar of tools instead of the public site header.

const NAVS = {
    agency: {
        label: "Agency console",
        workspace: "Deccan Self Drive",
        person: "Pranav Gokhale",
        items: [
            { to: "/agency", label: "Bookings", icon: LayoutDashboard, end: true },
            { to: "/agency/vehicles", label: "Vehicles", icon: CarFront },
            { to: "/agency/profile", label: "Agency profile", icon: Store },
        ],
    },
    admin: {
        label: "Admin",
        workspace: "Rentable platform",
        person: "Platform admin",
        items: [
            { to: "/admin", label: "Agencies", icon: Building2, end: true },
            { to: "/admin/agents/new", label: "Create agent", icon: UserPlus },
            { to: "/admin/vehicles", label: "Vehicle review", icon: ShieldAlert },
        ],
    },
};

const linkClass = ({ isActive }) =>
    `flex h-11 items-center gap-3 rounded-full px-4 text-[15px] font-semibold transition-colors ${isActive ? "bg-plate text-asphalt" : "text-paper/75 hover:bg-paper/10 hover:text-paper"}`;

export default function ConsoleLayout({ section = "agency" }) {
    const nav = NAVS[section];
    return (
        <div className="min-h-dvh bg-kerb-soft lg:grid lg:grid-cols-[264px_1fr]">
            {/* Sidebar (desktop) */}
            <aside className="sticky top-0 hidden h-dvh flex-col bg-asphalt p-5 lg:flex">
                <Logo tone="light" />
                <div className="mt-8 rounded-panel bg-paper/5 p-4">
                    <p className="text-[13px] text-paper/55">{nav.label}</p>
                    <p className="mt-0.5 font-bold text-paper">{nav.workspace}</p>
                </div>
                <nav className="mt-6 flex flex-col gap-1" aria-label={nav.label}>
                    {nav.items.map((item) => (
                        <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                            <item.icon size={18} strokeWidth={2.25} aria-hidden="true" />
                            {item.label}
                        </NavLink>
                    ))}
                </nav>
                <div className="mt-auto border-t border-paper/10 pt-4">
                    <p className="px-4 text-sm font-semibold text-paper">{nav.person}</p>
                    <NavLink to="/account/password" className={linkClass}>
                        <KeyRound size={18} strokeWidth={2.25} aria-hidden="true" />
                        Change password
                    </NavLink>
                    <button type="button" className="flex h-11 w-full items-center gap-3 rounded-full px-4 text-[15px] font-semibold text-paper/75 hover:bg-paper/10 hover:text-paper">
                        <LogOut size={18} strokeWidth={2.25} aria-hidden="true" />
                        Log out
                    </button>
                </div>
            </aside>

            {/* Top bar (mobile and tablet) */}
            <div className="sticky top-0 z-30 bg-asphalt px-4 pb-3 pt-4 lg:hidden">
                <div className="flex items-center justify-between">
                    <Logo tone="light" />
                    <span className="truncate pl-4 text-sm font-semibold text-paper/70">{nav.workspace}</span>
                </div>
                <nav className="-mx-1 mt-3 flex gap-1 overflow-x-auto" aria-label={nav.label}>
                    {nav.items.map((item) => (
                        <NavLink key={item.to} to={item.to} end={item.end} className={(s) => `${linkClass(s)} h-9 shrink-0 text-sm`}>
                            <item.icon size={16} strokeWidth={2.25} aria-hidden="true" />
                            {item.label}
                        </NavLink>
                    ))}
                </nav>
            </div>

            <main id="main" className="min-w-0 px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
                <div className="mx-auto max-w-6xl">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
