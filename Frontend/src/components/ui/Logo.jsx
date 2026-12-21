import { Link } from "react-router";

export default function Logo({ to = "/", tone = "dark" }) {
    return (
        <Link to={to} className="inline-flex items-center gap-2" aria-label="Rentable home">
            <span className="flex h-8 w-11 items-center justify-center rounded-plate border-2 border-asphalt bg-plate">
                <span className="type-plate text-[17px] leading-none text-asphalt">R</span>
            </span>
            <span className={`text-[22px] font-extrabold tracking-[-0.03em] ${tone === "light" ? "text-paper" : "text-asphalt"}`}>
                rentable
            </span>
        </Link>
    );
}
