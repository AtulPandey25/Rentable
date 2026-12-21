import { Link } from "react-router";
import { CalendarDays, Store, Truck, CarFront } from "lucide-react";
import { Container } from "../../components/layout/PublicLayout.jsx";
import Button from "../../components/ui/Button.jsx";
import Plate, { bookingRef } from "../../components/ui/Plate.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import VehicleArt from "../../components/ui/VehicleArt.jsx";
import HoldTimer from "../../components/booking/HoldTimer.jsx";
import { PageHeader, Tabs, EmptyState, Pagination } from "../../components/ui/Misc.jsx";
import { myBookings } from "../../data/mock.js";
import { rupees, formatDate, formatTime } from "../../utils/format.js";

const TABS = [
    { value: "all", label: "All", to: "/bookings", count: 5 },
    { value: "upcoming", label: "Upcoming", to: "/bookings?status=BOOKED", count: 2 },
    { value: "active", label: "In use", to: "/bookings?status=DELIVERED", count: 1 },
    { value: "past", label: "Completed", to: "/bookings?status=RETURNED", count: 1 },
    { value: "cancelled", label: "Cancelled", to: "/bookings?status=CANCELLED", count: 1 },
];

function BookingRow({ b }) {
    return (
        <li className="relative grid gap-4 border-b-2 border-kerb py-6 last:border-b-0 sm:grid-cols-[120px_1fr_auto] sm:items-center">
            <div className="w-28 sm:w-full"><VehicleArt type={b.vehicle.type} rounded="rounded-field" /></div>

            <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={b.status} />
                    {b.status === "PENDING_PAYMENT" && <HoldTimer compact remaining="12:48" />}
                </div>
                <h2 className="mt-2 text-xl font-bold">
                    <Link to={b.status === "PENDING_PAYMENT" ? `/checkout/${b.id}` : `/bookings/${b.id}`} className="after:absolute after:inset-0">
                        {b.vehicle.brand} {b.vehicle.model}
                    </Link>
                </h2>
                <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[15px] text-muted">
                    <li className="inline-flex items-center gap-1.5"><CalendarDays size={15} aria-hidden="true" />{formatDate(b.startAt)}, {formatTime(b.startAt)} to {formatDate(b.endAt)}</li>
                    <li className="inline-flex items-center gap-1.5">
                        {b.fulfilment === "DELIVERY" ? <Truck size={15} aria-hidden="true" /> : <Store size={15} aria-hidden="true" />}
                        {b.fulfilment === "DELIVERY" ? "Delivery" : `Pickup at ${b.agencyName}`}
                    </li>
                </ul>
                {b.refund && (
                    <p className="mt-2 text-[15px] font-medium text-go">{rupees(b.refund.amount)} refunded to your account</p>
                )}
            </div>

            <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <Plate size="sm">{bookingRef(b.id)}</Plate>
                <p className="tabular text-xl font-bold">{rupees(b.totalAmount)}</p>
                {b.status === "PENDING_PAYMENT" && <Button size="sm" to={`/checkout/${b.id}`} className="relative z-10">Pay now</Button>}
            </div>
        </li>
    );
}

export default function MyBookings() {
    const bookings = myBookings;

    return (
        <Container className="max-w-5xl">
            <PageHeader title="My bookings" actions={<Button variant="outline" to="/search">Book a vehicle</Button>} />
            <Tabs items={TABS} active="all" />

            {bookings.length > 0 ? (
                <>
                    <ul className="mt-4">
                        {bookings.map((b) => <BookingRow key={b.id} b={b} />)}
                    </ul>
                    <Pagination page={1} totalPages={1} total={5} label="bookings" />
                </>
            ) : (
                <div className="mt-6">
                    <EmptyState icon={CarFront} title="No bookings yet" text="Find a car, bike or scooter near you. Booking takes about two minutes." action={<Button to="/search">Find a vehicle</Button>} />
                </div>
            )}
        </Container>
    );
}
