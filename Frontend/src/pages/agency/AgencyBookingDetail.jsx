import { Phone, MapPin, MessageSquareText, CalendarDays, Truck, CircleAlert, Navigation } from "lucide-react";
import Button from "../../components/ui/Button.jsx";
import Plate from "../../components/ui/Plate.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import { Field, Textarea } from "../../components/ui/Field.jsx";
import { PageHeader, Panel, InfoRow, Notice } from "../../components/ui/Misc.jsx";
import Timeline from "../../components/booking/Timeline.jsx";
import PriceBreakdown from "../../components/booking/PriceBreakdown.jsx";
import { nextAction } from "./nextAction.js";
import { bookingDetail } from "../../data/mock.js";
import { formatDateTime, rupees } from "../../utils/format.js";

export default function AgencyBookingDetail() {
    const b = { ...bookingDetail, customerName: "Neha Kulkarni" };
    const next = nextAction(b);
    const canCancel = ["BOOKED", "OUT_FOR_DELIVERY"].includes(b.status);
    const canAbort = b.status === "OUT_FOR_DELIVERY";

    return (
        <>
            <PageHeader
                title={`${b.vehicle.brand} ${b.vehicle.model}`}
                back={{ to: "/agency", label: "All bookings" }}
                actions={<Plate size="lg">{b.vehicle.registrationNumber}</Plate>}
            >
                <div className="mt-3"><StatusBadge status={b.status} /></div>
            </PageHeader>

            <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
                <div className="flex flex-col gap-6">
                    {/* Next step: the main job of this page */}
                    {next && (
                        <Panel tone="yellow" className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                            <div>
                                <h2 className="text-xl font-bold">Next: {next.label.toLowerCase()}</h2>
                                <p className="mt-1 text-asphalt-soft">Handover {formatDateTime(b.startAt)}, {b.fulfilment === "DELIVERY" ? "at the customer's address" : "at your agency"}.</p>
                            </div>
                            <Button variant="dark" size="lg" className="shrink-0">{next.label}</Button>
                        </Panel>
                    )}

                    <Panel className="bg-paper p-5 sm:p-6">
                        <h2 className="text-xl font-bold">Customer</h2>
                        <dl className="mt-3 divide-y-2 divide-kerb-soft text-[15px]">
                            <InfoRow label="Name">{b.customerName}</InfoRow>
                            <InfoRow label={<span className="inline-flex items-center gap-2"><Phone size={16} aria-hidden="true" />Mobile</span>}>
                                <a href={`tel:${b.contactPhone.replace(/\s/g, "")}`} className="underline underline-offset-4">{b.contactPhone}</a>
                            </InfoRow>
                            {b.delivery && (
                                <InfoRow label={<span className="inline-flex items-center gap-2"><MapPin size={16} aria-hidden="true" />Address</span>}>
                                    <span className="block max-w-[32ch]">{b.delivery.address}</span>
                                </InfoRow>
                            )}
                            {b.delivery?.note && (
                                <InfoRow label={<span className="inline-flex items-center gap-2"><MessageSquareText size={16} aria-hidden="true" />Note</span>}>
                                    <span className="block max-w-[32ch]">{b.delivery.note}</span>
                                </InfoRow>
                            )}
                        </dl>
                        {b.delivery && (
                            <div className="mt-4 flex flex-wrap gap-2">
                                <Button variant="outline" size="sm" icon={Navigation} href="https://maps.google.com" target="_blank" rel="noreferrer">Open in Maps</Button>
                                <Button variant="outline" size="sm" icon={Phone} href={`tel:${b.contactPhone.replace(/\s/g, "")}`}>Call customer</Button>
                            </div>
                        )}
                    </Panel>

                    <Panel className="bg-paper p-5 sm:p-6">
                        <h2 className="mb-5 text-xl font-bold">Progress</h2>
                        <Timeline timeline={b.timeline} fulfilment={b.fulfilment} />
                    </Panel>
                </div>

                <aside className="flex flex-col gap-4">
                    <Panel className="bg-paper p-5">
                        <h2 className="text-lg font-bold">Rental</h2>
                        <dl className="mt-2 divide-y-2 divide-kerb-soft text-[15px]">
                            <InfoRow label={<span className="inline-flex items-center gap-2"><CalendarDays size={16} aria-hidden="true" />Start</span>}>{formatDateTime(b.startAt)}</InfoRow>
                            <InfoRow label={<span className="inline-flex items-center gap-2"><CalendarDays size={16} aria-hidden="true" />End</span>}>{formatDateTime(b.endAt)}</InfoRow>
                            <InfoRow label={<span className="inline-flex items-center gap-2"><Truck size={16} aria-hidden="true" />Handover</span>}>{b.fulfilment === "DELIVERY" ? "Delivery" : "Pickup"}</InfoRow>
                        </dl>
                        <div className="mt-4 border-t-2 border-kerb-soft pt-2">
                            <PriceBreakdown price={b} />
                        </div>
                    </Panel>

                    {canAbort && (
                        <Panel className="bg-paper p-5">
                            <h2 className="text-lg font-bold">Trip not working out?</h2>
                            <p className="mt-1 text-[15px] text-muted">Bring the vehicle back and try the delivery again later. The booking stays confirmed.</p>
                            <Button variant="outline" full className="mt-4">Abort this trip</Button>
                        </Panel>
                    )}

                    {canCancel && (
                        <Panel className="bg-paper p-5">
                            <h2 className="text-lg font-bold">Cancel booking</h2>
                            <p className="mt-1 text-[15px] text-muted">
                                The customer gets a full refund of <span className="tabular font-semibold text-asphalt">{rupees(b.totalAmount)}</span>. Only cancel if you can't provide the vehicle.
                            </p>
                            <details className="group mt-4">
                                <summary className="inline-flex h-11 cursor-pointer list-none items-center rounded-full border-2 border-stop px-5 font-semibold text-stop hover:bg-stop-soft group-open:hidden [&::-webkit-details-marker]:hidden">
                                    Cancel booking
                                </summary>
                                <form className="flex flex-col gap-3">
                                    <Field label="Reason for the customer" htmlFor="reason" hint="Required. The customer sees this.">
                                        <Textarea id="reason" name="reason" rows={3} maxLength={300} required placeholder="e.g. The vehicle failed its service check this morning." />
                                    </Field>
                                    <Button type="submit" variant="danger" full>Cancel and refund in full</Button>
                                </form>
                            </details>
                        </Panel>
                    )}

                    {!canCancel && (
                        <Notice tone="info" icon={CircleAlert}>Bookings can't be cancelled once the vehicle is delivered.</Notice>
                    )}
                </aside>
            </div>
        </>
    );
}
