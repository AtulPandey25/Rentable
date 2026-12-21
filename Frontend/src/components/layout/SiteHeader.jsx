import { NavLink } from "react-router";
import { Menu, UserRound } from "lucide-react";
import Logo from "../ui/Logo.jsx";
import Button from "../ui/Button.jsx";

const NAV = [
    { to: "/search", label: "Find a vehicle" },
    { to: "/bookings", label: "My bookings" },
    { to: "/agency", label: "For agencies" },
];

const navClass = ({ isActive }) =>
    `rounded-full px-4 py-2 text-[15px] font-semibold transition-colors ${isActive ? "bg-plate-soft text-asphalt" : "text-asphalt-soft hover:text-asphalt"}`;

// `user` is null when logged out, or { name } when logged in.
export default function SiteHeader({ user = null }) {
    return (
        <header className="sticky top-0 z-40 border-b-2 border-kerb bg-paper/95 backdrop-blur">
            <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
                <Logo />

                <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
                    {NAV.map((item) => (
                        <NavLink key={item.to} to={item.to} className={navClass}>{item.label}</NavLink>
                    ))}
                </nav>

                <div className="hidden items-center gap-2 md:flex">
                    {user ? (
                        <Button variant="outline" size="sm" to="/account" icon={UserRound}>{user.name}</Button>
                    ) : (
                        <>
                            <Button variant="ghost" size="sm" to="/login">Log in</Button>
                            <Button variant="dark" size="sm" to="/signup">Sign up</Button>
                        </>
                    )}
                </div>

                {/* Mobile menu: native <details>, no JavaScript needed */}
                <details className="group relative md:hidden">
                    <summary className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full border-2 border-kerb [&::-webkit-details-marker]:hidden" aria-label="Open menu">
                        <Menu size={20} aria-hidden="true" />
                    </summary>
                    <div className="absolute right-0 top-14 w-64 rounded-panel border-2 border-asphalt bg-paper p-3">
                        <nav className="flex flex-col" aria-label="Main">
                            {NAV.map((item) => (
                                <NavLink key={item.to} to={item.to} className={navClass}>{item.label}</NavLink>
                            ))}
                        </nav>
                        <div className="mt-3 flex flex-col gap-2 border-t-2 border-kerb pt-3">
                            {user ? (
                                <Button variant="outline" size="sm" to="/account" icon={UserRound} full>Your account</Button>
                            ) : (
                                <>
                                    <Button variant="outline" size="sm" to="/login" full>Log in</Button>
                                    <Button variant="dark" size="sm" to="/signup" full>Sign up</Button>
                                </>
                            )}
                        </div>
                    </div>
                </details>
            </div>
        </header>
    );
}
