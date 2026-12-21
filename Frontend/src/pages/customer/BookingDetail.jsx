import { MapPin, Phone, Store, Truck, CalendarDays, CircleAlert, Undo2, MessageSquareText } from "lucide-react";
import { Container } from "../../components/layout/PublicLayout.jsx";
import Button from "../../components/ui/Button.jsx";
import Plate, { bookingRef } from "../../components/ui/Plate.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import VehicleArt from "../../components/ui/VehicleArt.jsx";
import { Field, Textarea } from "../../components/ui/Field.jsx";
import { PageHeader, Panel, InfoRow, Notice } from "../../components/ui/Misc.jsx";
import Timeline from "../../components/booking/Timeline.jsx";
import PriceBreakdown from "../../components/booking/PriceBreakdown.jsx";
import { bookingDetail } from "../../data/mock.js";
import { rupees, formatDateTime } from "../../utils/format.js";

export default function BookingDetail() {
    const b = bookingDetail;
    const canCancel = b.status === "BOOKED";
    const canRequestReturn = b.status === "DELIVERED";
    const refundIfCancelled = Math.floor((b.totalAmount * 90) / 100);

    return (
        <Container className="max-w-6xl">
            <PageHeader
                title={`${b.vehicle.brand} ${b.vehicle.model}`}
                back={{ to: "/bookings", label: "My bookings" }}
                actions={<Plate size="lg" title="Booking reference">{bookingRef(b.id)}</Plate>}
            >
                <div className="mt-3 flex flex-wrap items-center gap-3">
                    <StatusBadge status={b.status} />
                    <span className="text-muted">{b.agency.name}</span>
                </div>
            </PageHeader>

            <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
                <div className="flex flex-col gap-6">
                    <Panel className="p-5 sm:p-6">
                        <h2 className="mb-5 text-xl font-bold">Progress</h2>
                        <Timeline timeline={b.timeline} fulfilment={b.fulfilment} />
                    </Panel>

                    <Panel className="p-5 sm:p-6">
                        <div className="flex items-start gap-4">
                            <div className="w-28 shrink-0"><VehicleArt type={b.vehicle.type} rounded="rounded-field" /></div>
                            <div>
                                <h2 className="text-xl font-bold">Your rental</h2>
                                <p className="mt-1 text-muted">Registration</p>
                                <Plate size="sm" className="mt-1">{b.vehicle.registrationNumber}</Plate>
                            </div>
                        </div>
                        <dl className="mt-5 divide-y-2 divide-kerb-soft border-t-2 border-kerb-soft text-[15px]">
                            <InfoRow label={<span className="inline-flex items-center gap-2"><CalendarDays size={16} aria-hidden="true" />Pick-up</span>}>{formatDateTime(b.startAt)}</InfoRow>
                            <InfoRow label={<span className="inline-flex items-center gap-2"><CalendarDays size={16} aria-hidden="true" />Return</span>}>{formatDateTime(b.endAt)}</InfoRow>
                            <InfoRow label={<span className="inline-flex items-center gap-2">{b.fulfilment === "DELIVERY" ? <Truck size={16} aria-hidden="true" /> : <Store size={16} aria-hidden="true" />}Handover</span>}>
                                {b.fulfilment === "DELIVERY" ? "Delivered to your address" : "Pick up at the agency"}
                            </InfoRow>
                            {b.delivery && (
                                <InfoRow label={<span className="inline-flex items-center gap-2"><MapPin size={16} aria-hidden="true" />Address</span>}>
                                    <span className="block max-w-[30ch]">{b.delivery.address}</span>
                                </InfoRow>
                            )}
                            {b.delivery?.note && (
                                <InfoRow label={<span className="inline-flex items-center gap-2"><MessageSquareText size={16} aria-hidden="true" />Note</span>}>
                                    <span className="block max-w-[30ch]">{b.delivery.note}</span>
                                </InfoRow>
                            )}
                            <InfoRow label={<span className="inline-flex items-center gap-2"><Phone size={16} aria-hidden="true" />Mobile</span>}>{b.contactPhone}</InfoRow>
                        </dl>
                    </Panel>

                    <Panel className="p-5 sm:p-6">
                        <h2 className="mb-3 text-xl font-bold">What you paid</h2>
                        <PriceBreakdown price={b} />
                    </Panel>
                </div>

                {/* ===== Actions ===== */}
                <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
                    {canCancel && (
                        <Panel className="p-5">
                            <h2 className="text-lg font-bold">Cancel booking</h2>
                            <p className="mt-1 text-[15px] text-muted">
                                You'll get <span className="tabular font-semibold text-asphalt">{rupees(refundIfCancelled)}</span> back (90%). Refunds take 5 to 7 working days.
                            </p>
                            {/* Native disclosure: opens the confirm form without any JavaScript */}
                            <details className="group mt-4">
                                <summary className="inline-flex h-11 cursor-pointer list-none items-center rounded-full border-2 border-stop px-5 font-semibold text-stop hover:bg-stop-soft group-open:hidden [&::-webkit-details-marker]:hidden">
                                    Cancel booking
                                </summary>
                                <form className="flex flex-col gap-3">
                                    <Field label="Reason" htmlFor="reason" optional>
                                        <Textarea id="reason" name="reason" rows={2} maxLength={300} placeholder="Plans changed" />
                                    </Field>
                                    <Button type="submit" variant="danger" full>Cancel and refund {rupees(refundIfCancelled)}</Button>
                                </form>
                            </details>
                        </Panel>
                    )}

                    {canRequestReturn && (
                        <Panel tone="soft" className="p-5">
                            <h2 className="text-lg font-bold">Done early?</h2>
                            <p className="mt-1 text-[15px] text-asphalt-soft">Ask the agency to collect the vehicle now. Early returns are charged for the full booking.</p>
                            <Button variant="dark" icon={Undo2} full className="mt-4">Request collection</Button>
                        </Panel>
                    )}

                    {!canCancel && !canRequestReturn && b.status !== "CANCELLED" && (
                        <Notice tone="warning" icon={CircleAlert} title="This booking can't be cancelled now">
                            The vehicle has already left the agency. Call the agency if something is wrong.
                        </Notice>
                    )}

                    <Panel className="p-5">
                        <h2 className="text-lg font-bold">Need help?</h2>
                        <p className="mt-1 text-[15px] text-muted">Call the agency for anything about the vehicle or handover.</p>
                        <Button variant="outline" icon={Phone} href="tel:+919764088120" full className="mt-4">Call {b.agency.name}</Button>
                    </Panel>
                </aside>
            </div>
        </Container>
    );
}
