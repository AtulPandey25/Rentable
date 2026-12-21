import { Link } from "react-router";
import { MapPin, CalendarDays, Search, CarFront, Bike, Truck, ShieldCheck, ChevronRight } from "lucide-react";
import Plate from "../components/ui/Plate.jsx";
import Button from "../components/ui/Button.jsx";
import { Field, Input, Select } from "../components/ui/Field.jsx";
import VehicleCard from "../components/vehicle/VehicleCard.jsx";
import { vehicles, vehicleTypes } from "../data/mock.js";
import { rupees } from "../utils/format.js";

const RACK = [
    { plate: "MH12 RT 4471", name: "Maruti Swift", agency: "Deccan Self Drive", price: 180000, tilt: "-rotate-2" },
    { plate: "MH12 RB 0907", name: "Royal Enfield Classic 350", agency: "Ride Easy Rentals", price: 120000, tilt: "rotate-1" },
    { plate: "MH14 RK 7720", name: "Mahindra XUV700", agency: "Deccan Self Drive", price: 420000, tilt: "-rotate-1" },
    { plate: "MH12 RS 1288", name: "Honda Activa 6G", agency: "Ride Easy Rentals", price: 50000, tilt: "rotate-2" },
];

const TYPE_ICONS = { CAR: CarFront, BIKE: Bike, SCOOTER: Bike, OTHER: Truck };

const STEPS = [
    ["Pick your dates and vehicle", "Search by area. Every price shown is the full price for your dates, delivery included."],
    ["Pay within 15 minutes", "Booking reserves the vehicle for you while you pay with UPI, card or net banking."],
    ["Collect it or get it delivered", "Pick it up at the agency, or the agency brings it to your door and collects it after."],
];

const REFUNDS = [
    ["You cancel before the vehicle leaves", "90% back"],
    ["The agency cancels", "100% back"],
    ["Your payment arrives after the slot is taken", "100% back, automatically"],
];

export default function Home() {
    return (
        <>
            {/* ===== Hero ===== */}
            <section className="border-b-2 border-asphalt bg-plate">
                <div className="mx-auto grid max-w-7xl gap-12 px-5 pb-14 pt-12 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:pb-20 lg:pt-16">
                    <div>
                        <h1 className="type-display max-w-[13ch] text-[46px] sm:text-[64px] lg:text-[76px]">
                            Rent a car or bike from the agency down the road.
                        </h1>
                        <p className="mt-5 max-w-[46ch] text-lg text-asphalt-soft">
                            Local self-drive agencies, one booking flow. Pick up at the agency or get the keys delivered to your door.
                        </p>

                        <form action="/search" className="mt-8 rounded-panel border-2 border-asphalt bg-paper p-4 sm:p-5" aria-label="Search vehicles">
                            <div className="grid gap-3 sm:grid-cols-2">
                                <Field label="Where" htmlFor="where" className="sm:col-span-2">
                                    <Input id="where" name="where" icon={MapPin} placeholder="Area or landmark, e.g. Kothrud, Pune" />
                                </Field>
                                <Field label="Pick-up" htmlFor="start">
                                    <Input id="start" name="start" type="datetime-local" step="3600" icon={CalendarDays} />
                                </Field>
                                <Field label="Return" htmlFor="end">
                                    <Input id="end" name="end" type="datetime-local" step="3600" icon={CalendarDays} />
                                </Field>
                                <Field label="Vehicle" htmlFor="type">
                                    <Select id="type" name="type" defaultValue="">
                                        <option value="">Any vehicle</option>
                                        <option value="CAR">Car</option>
                                        <option value="BIKE">Bike</option>
                                        <option value="SCOOTER">Scooter</option>
                                    </Select>
                                </Field>
                                <div className="flex items-end">
                                    <Button type="submit" variant="dark" size="lg" icon={Search} full>Search vehicles</Button>
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* The plate rack: the page's one memorable element */}
                    <div className="relative hidden lg:block" aria-label="Vehicles available today">
                        <div className="absolute -left-3 bottom-0 top-0 w-2 rounded-full bg-asphalt" aria-hidden="true" />
                        <ul className="flex h-full flex-col justify-center gap-5 pl-10">
                            {RACK.map((item, i) => (
                                <li key={item.plate} className={`plate-in ${item.tilt}`} style={{ animationDelay: `${150 + i * 110}ms` }}>
                                    <div className="flex items-center gap-5 rounded-panel border-2 border-asphalt bg-paper p-4 pr-6">
                                        <Plate size="lg">{item.plate}</Plate>
                                        <div className="min-w-0">
                                            <p className="truncate font-bold">{item.name}</p>
                                            <p className="truncate text-sm text-muted">{item.agency}</p>
                                        </div>
                                        <p className="ml-auto shrink-0 text-right">
                                            <span className="tabular text-lg font-extrabold">{rupees(item.price)}</span>
                                            <span className="block text-xs text-muted">a day</span>
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {/* ===== Vehicle types ===== */}
            <section className="mx-auto max-w-7xl px-5 pt-16 sm:px-8">
                <h2 className="text-[30px] font-extrabold sm:text-[36px]">What do you need?</h2>
                <ul className="mt-6 grid gap-0.5 overflow-hidden rounded-panel border-2 border-asphalt bg-asphalt sm:grid-cols-2 lg:grid-cols-4">
                    {vehicleTypes.map((t) => {
                        const Icon = TYPE_ICONS[t.value];
                        return (
                            <li key={t.value} className="bg-paper">
                                <Link to={`/search?type=${t.value}`} className="group flex items-center gap-4 px-5 py-6 hover:bg-plate-soft">
                                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-plate">
                                        <Icon size={22} strokeWidth={2.25} aria-hidden="true" />
                                    </span>
                                    <span>
                                        <span className="block text-lg font-bold">{t.label}</span>
                                        <span className="text-[15px] text-muted">from {rupees(t.from)} a day</span>
                                    </span>
                                    <ChevronRight className="ml-auto text-muted group-hover:text-asphalt" size={20} aria-hidden="true" />
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </section>

            {/* ===== Nearby vehicles ===== */}
            <section className="mx-auto max-w-7xl px-5 pt-20 sm:px-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h2 className="text-[30px] font-extrabold sm:text-[36px]">Available near Kothrud</h2>
                        <p className="mt-1 text-muted">Based on your location. Prices are per day.</p>
                    </div>
                    <Button variant="outline" to="/search">See all vehicles</Button>
                </div>
                <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                    {vehicles.slice(0, 3).map((v) => <VehicleCard key={v.id} vehicle={v} />)}
                </div>
            </section>

            {/* ===== How it works (a real sequence) ===== */}
            <section className="mx-auto max-w-7xl px-5 pt-24 sm:px-8">
                <h2 className="text-[30px] font-extrabold sm:text-[36px]">How renting works</h2>
                <ol className="mt-8 grid gap-8 md:grid-cols-3">
                    {STEPS.map(([title, text], i) => (
                        <li key={title} className="flex gap-4">
                            <span className="type-plate flex h-10 w-12 shrink-0 items-center justify-center rounded-plate border-2 border-asphalt bg-plate text-xl">{i + 1}</span>
                            <div>
                                <h3 className="text-xl font-bold">{title}</h3>
                                <p className="mt-1.5 max-w-[38ch] text-muted">{text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>

            {/* ===== Refund policy ===== */}
            <section id="refunds" className="mx-auto max-w-7xl scroll-mt-24 px-5 pt-24 sm:px-8">
                <div className="grid gap-8 rounded-panel bg-plate-soft p-6 sm:p-10 lg:grid-cols-[1fr_1.3fr]">
                    <div>
                        <ShieldCheck size={32} strokeWidth={2} aria-hidden="true" />
                        <h2 className="mt-4 text-[30px] font-extrabold">If plans change</h2>
                        <p className="mt-2 max-w-[42ch] text-asphalt-soft">
                            Refunds go back to the account you paid from, usually within 5 to 7 working days.
                        </p>
                    </div>
                    <dl className="divide-y-2 divide-asphalt/10 self-center">
                        {REFUNDS.map(([when, what]) => (
                            <div key={when} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                                <dt className="text-[17px]">{when}</dt>
                                <dd className="text-lg font-extrabold sm:shrink-0 sm:text-right">{what}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            {/* ===== For agencies ===== */}
            <section className="mx-auto max-w-7xl px-5 pt-24 sm:px-8">
                <div className="flex flex-col gap-6 rounded-panel bg-asphalt p-8 text-paper sm:p-12 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="max-w-[20ch] text-[30px] font-extrabold sm:text-[36px]">Run a rental agency? List your fleet on Rentable.</h2>
                        <p className="mt-3 max-w-[52ch] text-paper/70">
                            Get bookings that are already paid for, manage deliveries and returns from one console, and let refunds run themselves.
                        </p>
                    </div>
                    <Button variant="primary" size="lg" href="mailto:partners@rentable.in" className="shrink-0">Talk to our team</Button>
                </div>
            </section>
        </>
    );
}
