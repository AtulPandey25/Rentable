import { Lock, MapPin, CalendarDays, Phone, Truck } from "lucide-react";
import { Container } from "../../components/layout/PublicLayout.jsx";
import Button from "../../components/ui/Button.jsx";
import Plate, { bookingRef } from "../../components/ui/Plate.jsx";
import VehicleArt from "../../components/ui/VehicleArt.jsx";
import { PageHeader, Panel, InfoRow } from "../../components/ui/Misc.jsx";
import HoldTimer from "../../components/booking/HoldTimer.jsx";
import PriceBreakdown from "../../components/booking/PriceBreakdown.jsx";
import { myBookings, sampleQuote } from "../../data/mock.js";
import { formatDateTime, rupees } from "../../utils/format.js";

export default function Checkout() {
    const booking = myBookings[0];
    const price = sampleQuote;

    return (
        <Container className="max-w-5xl">
            <PageHeader title="Review and pay" back={{ to: `/vehicles/${booking.vehicle.id}`, label: "Back to vehicle" }} />

            <HoldTimer remaining="12:48" expiresAt={booking.holdExpiresAt} />

            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
                <div className="flex flex-col gap-6">
                    <Panel className="p-5 sm:p-6">
                        <div className="flex items-start gap-4">
                            <div className="w-28 shrink-0"><VehicleArt type={booking.vehicle.type} rounded="rounded-field" /></div>
                            <div className="min-w-0">
                                <h2 className="text-xl font-bold">{booking.vehicle.brand} {booking.vehicle.model}</h2>
                                <p className="text-muted">{booking.agencyName}</p>
                                <Plate size="sm" className="mt-3" title="Booking reference">{bookingRef(booking.id)}</Plate>
                            </div>
                        </div>
                        <dl className="mt-5 divide-y-2 divide-kerb-soft border-t-2 border-kerb-soft text-[15px]">
                            <InfoRow label={<span className="inline-flex items-center gap-2"><CalendarDays size={16} aria-hidden="true" />Pick-up</span>}>{formatDateTime(booking.startAt)}</InfoRow>
                            <InfoRow label={<span className="inline-flex items-center gap-2"><CalendarDays size={16} aria-hidden="true" />Return</span>}>{formatDateTime(booking.endAt)}</InfoRow>
                            <InfoRow label={<span className="inline-flex items-center gap-2"><Truck size={16} aria-hidden="true" />Handover</span>}>Delivered to your address</InfoRow>
                            <InfoRow label={<span className="inline-flex items-center gap-2"><MapPin size={16} aria-hidden="true" />Address</span>}>
                                <span className="block max-w-[28ch]">Flat 1203, Tower B, Amanora Park Town, Hadapsar</span>
                            </InfoRow>
                            <InfoRow label={<span className="inline-flex items-center gap-2"><Phone size={16} aria-hidden="true" />Mobile</span>}>+91 98765 43210</InfoRow>
                        </dl>
                    </Panel>

                    <Panel tone="soft" className="p-5 sm:p-6">
                        <h2 className="text-lg font-bold">Cancellation</h2>
                        <p className="mt-1 text-[15px] text-asphalt-soft">
                            Cancel any time before the vehicle leaves the agency and get 90% back. If the agency cancels, you get everything back.
                        </p>
                    </Panel>
                </div>

                <aside className="lg:sticky lg:top-24 lg:self-start">
                    <Panel className="border-asphalt p-5 sm:p-6">
                        <h2 className="text-lg font-bold">Price</h2>
                        <PriceBreakdown price={price} className="mt-3" />
                        <Button variant="primary" size="lg" full className="mt-6" icon={Lock}>Pay {rupees(price.totalAmount)}</Button>
                        <p className="mt-3 text-center text-sm text-muted">UPI, cards and net banking through Razorpay. We never see your card details.</p>
                        <div className="mt-5 border-t-2 border-kerb-soft pt-4 text-center">
                            <button type="button" className="text-sm font-semibold text-muted underline underline-offset-4 hover:text-stop">Cancel this reservation</button>
                        </div>
                    </Panel>
                </aside>
            </div>
        </Container>
    );
}
