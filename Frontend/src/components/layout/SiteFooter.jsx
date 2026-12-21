import { Link } from "react-router";
import Logo from "../ui/Logo.jsx";

const COLUMNS = [
    { title: "Rent", links: [["Cars", "/search?type=CAR"], ["Bikes", "/search?type=BIKE"], ["Scooters", "/search?type=SCOOTER"], ["My bookings", "/bookings"]] },
    { title: "Agencies", links: [["Agency console", "/agency"], ["List your fleet", "mailto:partners@rentable.in"]] },
    { title: "Help", links: [["Cancellation and refunds", "/#refunds"], ["Contact support", "mailto:support@rentable.in"]] },
];

export default function SiteFooter() {
    return (
        <footer className="mt-24 bg-asphalt text-paper">
            <div className="road-line road-line-plate" aria-hidden="true" />
            <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_repeat(3,1fr)]">
                <div>
                    <Logo tone="light" />
                    <p className="mt-4 max-w-[34ch] text-[15px] text-paper/70">
                        Cars, bikes and scooters from local agencies. Pick up at the agency or get it delivered to your door.
                    </p>
                </div>
                {COLUMNS.map((col) => (
                    <div key={col.title}>
                        <h2 className="text-[15px] font-bold text-plate">{col.title}</h2>
                        <ul className="mt-3 space-y-2">
                            {col.links.map(([label, to]) => (
                                <li key={label}>
                                    {to.startsWith("mailto:") ? (
                                        <a href={to} className="text-[15px] text-paper/80 hover:text-paper">{label}</a>
                                    ) : (
                                        <Link to={to} className="text-[15px] text-paper/80 hover:text-paper">{label}</Link>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
            <div className="border-t border-paper/10">
                <p className="mx-auto max-w-7xl px-5 py-5 text-sm text-paper/50 sm:px-8">© 2026 Rentable. Payments secured by Razorpay.</p>
            </div>
        </footer>
    );
}
