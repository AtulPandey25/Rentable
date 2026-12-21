import { MapPin, Users, Cog, Fuel, CalendarDays, Store, Truck, Phone, CircleAlert, Info } from "lucide-react";
import { Container } from "../components/layout/PublicLayout.jsx";
import VehicleArt from "../components/ui/VehicleArt.jsx";
import Button from "../components/ui/Button.jsx";
import { Field, Input, Textarea, ChoiceTile } from "../components/ui/Field.jsx";
import { PageHeader, Panel, Notice } from "../components/ui/Misc.jsx";
import PriceBreakdown from "../components/booking/PriceBreakdown.jsx";
import { vehicles, sampleQuote } from "../data/mock.js";
import { rupees, formatKm } from "../utils/format.js";

const RATE_ROWS = [
    ["hourlyRate", "Per hour"],
    ["dailyRate", "Per day"],
    ["weeklyRate", "Per week"],
    ["monthlyRate", "Per month"],
];

export default function VehicleDetail() {
    const v = vehicles[0];
    const quote = sampleQuote;

    return (
        <Container>
            <PageHeader title={`${v.brand} ${v.model}`} back={{ to: "/search", label: "Back to results" }}>
                <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[17px] text-muted">
                    <span className="inline-flex items-center gap-1.5"><Store size={17} aria-hidden="true" />{v.agency.name}</span>
                    <span className="inline-flex items-center gap-1.5"><MapPin size={17} aria-hidden="true" />{v.agency.area}, {formatKm(v.distanceKm)} away</span>
                </p>
            </PageHeader>

            <div className="grid gap-10 lg:grid-cols-[1fr_420px] lg:gap-14">
                {/* ===== Left: the vehicle ===== */}
                <div className="min-w-0">
                    <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
                        <VehicleArt type={v.type} alt={`${v.brand} ${v.model}`} />
                        <div className="grid grid-cols-3 gap-3 sm:grid-cols-1">
                            <VehicleArt type={v.type} rounded="rounded-field" className="opacity-70" />
                            <VehicleArt type={v.type} rounded="rounded-field" className="opacity-70" />
                            <VehicleArt type={v.type} rounded="rounded-field" className="opacity-70" />
                        </div>
                    </div>

                    <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                        {[
                            [Users, `${v.seats} seats`],
                            [Cog, v.transmission],
                            [Fuel, v.fuel],
                            [CalendarDays, `${v.year} model`],
                        ].map(([Icon, text]) => (
                            <li key={text} className="flex items-center gap-3 rounded-field bg-kerb-soft px-4 py-3 font-semibold">
                                <Icon size={19} aria-hidden="true" />{text}
                            </li>
                        ))}
                    </ul>

                    <section className="mt-12">
                        <h2 className="text-2xl font-bold">Rates</h2>
                        <p className="mt-1 text-muted">Longer rentals switch to the cheaper package automatically.</p>
                        <dl className="mt-4 grid grid-cols-2 gap-0.5 overflow-hidden rounded-panel border-2 border-asphalt bg-asphalt sm:grid-cols-4">
                            {RATE_ROWS.map(([key, label]) => (
                                <div key={key} className="bg-paper p-4">
                                    <dt className="text-sm text-muted">{label}</dt>
                                    <dd className="tabular mt-1 text-xl font-bold">{v[key] ? rupees(v[key]) : <span className="text-muted">Not offered</span>}</dd>
                                </div>
                            ))}
                        </dl>
                    </section>

                    <section className="mt-12">
                        <h2 className="text-2xl font-bold">Good to know</h2>
                        <ul className="mt-4 space-y-3 text-[17px]">
                            <li className="flex gap-3"><Info size={20} className="mt-0.5 shrink-0" aria-hidden="true" />Carry your original driving licence and one photo ID. The agency checks both at handover.</li>
                            <li className="flex gap-3"><Info size={20} className="mt-0.5 shrink-0" aria-hidden="true" />Fuel is not included. Return the vehicle with the same fuel level you got it with.</li>
                            <li className="flex gap-3"><Info size={20} className="mt-0.5 shrink-0" aria-hidden="true" />Bookings run on whole hours, at least 1 hour and up to 90 days.</li>
                        </ul>
                    </section>

                    <section className="mt-12">
                        <h2 className="text-2xl font-bold">The agency</h2>
                        <Panel className="mt-4 flex flex-wrap items-center gap-4 p-5">
                            <span className="flex size-14 items-center justify-center rounded-full bg-plate text-xl font-extrabold">DS</span>
                            <div className="min-w-0 flex-1">
                                <p className="text-lg font-bold">{v.agency.name}</p>
                                <p className="text-muted">Paud Road, Kothrud, Pune</p>
                            </div>
                            <Button variant="outline" size="sm" to="/search">More from this agency</Button>
                        </Panel>
                    </section>
                </div>

                {/* ===== Right: the booking box ===== */}
                <aside className="lg:sticky lg:top-24 lg:self-start">
                    <Panel tone="plain" className="border-asphalt p-5 sm:p-6">
                        <form className="flex flex-col gap-5" aria-label="Book this vehicle">
                            <div className="grid grid-cols-2 gap-3">
                                <Field label="Pick-up" htmlFor="startAt"><Input id="startAt" name="startAt" type="datetime-local" step="3600" defaultValue="2026-12-26T10:00" /></Field>
                                <Field label="Return" htmlFor="endAt"><Input id="endAt" name="endAt" type="datetime-local" step="3600" defaultValue="2026-12-27T16:00" /></Field>
                            </div>

                            <fieldset className="flex flex-col gap-2.5">
                                <legend className="mb-2.5 text-sm font-semibold">How do you want it?</legend>
                                <ChoiceTile name="fulfilment" value="PICKUP" icon={Store} title="Pick up at the agency" description="Free. Paud Road, Kothrud" />
                                <ChoiceTile name="fulfilment" value="DELIVERY" icon={Truck} defaultChecked title="Deliver to my address" description={`${rupees(20000)} for delivery and collection`} />
                            </fieldset>

                            <Field label="Delivery address" htmlFor="deliveryAddress">
                                <Textarea id="deliveryAddress" name="deliveryAddress" rows={2} placeholder="Flat, building, street, area" />
                            </Field>
                            <Field label="Note for the driver" htmlFor="deliveryNote" optional>
                                <Input id="deliveryNote" name="deliveryNote" placeholder="e.g. Call at the main gate" />
                            </Field>
                            <Field label="Mobile number" htmlFor="contactPhone" hint="The agency calls this number at handover.">
                                <Input id="contactPhone" name="contactPhone" type="tel" inputMode="tel" icon={Phone} placeholder="98765 43210" />
                            </Field>

                            <PriceBreakdown price={quote} />

                            <Button type="submit" variant="primary" size="lg" full>Reserve for {rupees(quote.totalAmount)}</Button>
                            <p className="-mt-2 text-center text-sm text-muted">We hold the vehicle for 15 minutes while you pay.</p>
                        </form>
                    </Panel>

                    {/* Shown when the quote endpoint answers 409 */}
                    <Notice tone="error" icon={CircleAlert} title="Not free for these times" className="mt-4 hidden">
                        Someone has booked this vehicle for part of your dates. Try other times or a similar vehicle.
                    </Notice>
                </aside>
            </div>
        </Container>
    );
}
