import { Upload, Trash2, Star } from "lucide-react";
import Button from "../../components/ui/Button.jsx";
import VehicleArt from "../../components/ui/VehicleArt.jsx";
import { Field, Input, Select, ChoiceTile } from "../../components/ui/Field.jsx";
import { PageHeader, Panel } from "../../components/ui/Misc.jsx";

// Used for both "Add vehicle" and "Edit vehicle" (pass the vehicle's values as defaultValue / value).
function Section({ title, description, children }) {
    return (
        <Panel className="grid gap-6 bg-paper p-5 sm:p-7 lg:grid-cols-[240px_1fr]">
            <div>
                <h2 className="text-lg font-bold">{title}</h2>
                {description && <p className="mt-1 text-[15px] text-muted">{description}</p>}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">{children}</div>
        </Panel>
    );
}

export default function VehicleForm() {
    const isEdit = false;

    return (
        <>
            <PageHeader
                title={isEdit ? "Edit vehicle" : "Add a vehicle"}
                back={{ to: "/agency/vehicles", label: "Vehicles" }}
            />

            <form className="flex flex-col gap-6" aria-label="Vehicle details">
                <Section title="The vehicle" description="What customers see in search results.">
                    <Field label="Type" htmlFor="type">
                        <Select id="type" name="type" defaultValue="CAR">
                            <option value="CAR">Car</option>
                            <option value="BIKE">Bike</option>
                            <option value="SCOOTER">Scooter</option>
                            <option value="OTHER">Other</option>
                        </Select>
                    </Field>
                    <Field label="Registration number" htmlFor="registrationNumber" hint="As printed on the plate. Shown to customers only after they pay.">
                        <Input id="registrationNumber" name="registrationNumber" placeholder="MH12 AB 1234" className="type-plate text-lg" />
                    </Field>
                    <Field label="Brand" htmlFor="brand"><Input id="brand" name="brand" placeholder="Maruti Suzuki" /></Field>
                    <Field label="Model" htmlFor="model"><Input id="model" name="model" placeholder="Swift" /></Field>
                    <Field label="Year" htmlFor="year"><Input id="year" name="year" inputMode="numeric" placeholder="2024" /></Field>
                    <Field label="Seats" htmlFor="seats"><Input id="seats" name="seats" inputMode="numeric" placeholder="5" /></Field>
                    <Field label="Transmission" htmlFor="transmission">
                        <Select id="transmission" name="transmission" defaultValue="MANUAL">
                            <option value="MANUAL">Manual</option>
                            <option value="AUTOMATIC">Automatic</option>
                        </Select>
                    </Field>
                    <Field label="Fuel" htmlFor="fuel">
                        <Select id="fuel" name="fuel" defaultValue="PETROL">
                            <option value="PETROL">Petrol</option>
                            <option value="DIESEL">Diesel</option>
                            <option value="CNG">CNG</option>
                            <option value="ELECTRIC">Electric</option>
                        </Select>
                    </Field>
                </Section>

                <Section title="Rates" description="Daily rate is required. Leave others empty if you don't offer them. Longer bookings use the cheapest combination.">
                    <Field label="Per day" htmlFor="dailyRate"><Input id="dailyRate" name="dailyRate" inputMode="decimal" placeholder="₹1,800" /></Field>
                    <Field label="Per hour" htmlFor="hourlyRate" optional><Input id="hourlyRate" name="hourlyRate" inputMode="decimal" placeholder="₹120" /></Field>
                    <Field label="Per week" htmlFor="weeklyRate" optional><Input id="weeklyRate" name="weeklyRate" inputMode="decimal" placeholder="₹10,500" /></Field>
                    <Field label="Per month" htmlFor="monthlyRate" optional><Input id="monthlyRate" name="monthlyRate" inputMode="decimal" placeholder="₹38,000" /></Field>
                </Section>

                <Section title="Photos" description="Up to 10 photos, JPG, PNG or WebP, 5 MB each. The first photo is the cover.">
                    <label htmlFor="photos" className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-panel border-2 border-dashed border-asphalt/40 bg-plate-soft px-6 py-10 text-center hover:border-asphalt sm:col-span-2">
                        <Upload size={26} strokeWidth={2} aria-hidden="true" />
                        <span className="font-semibold">Drop photos here or choose files</span>
                        <span className="text-sm text-muted">Front, side, interior and dashboard work best</span>
                        <input id="photos" name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" />
                    </label>
                    <ul className="grid grid-cols-3 gap-3 sm:col-span-2 sm:grid-cols-5">
                        {[0, 1, 2].map((i) => (
                            <li key={i} className="relative">
                                <VehicleArt type="CAR" rounded="rounded-field" />
                                {i === 0 && (
                                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-asphalt px-2 py-0.5 text-xs font-semibold text-plate">
                                        <Star size={11} fill="currentColor" aria-hidden="true" />Cover
                                    </span>
                                )}
                                <button type="button" className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-paper text-stop" aria-label={`Remove photo ${i + 1}`}>
                                    <Trash2 size={15} aria-hidden="true" />
                                </button>
                            </li>
                        ))}
                    </ul>
                </Section>

                <Section title="Visibility" description="Hidden vehicles keep their bookings but don't appear in search.">
                    <div className="grid gap-3 sm:col-span-2 sm:grid-cols-2">
                        <ChoiceTile name="status" value="ACTIVE" defaultChecked title="Active" description="Customers can find and book it" />
                        <ChoiceTile name="status" value="INACTIVE" title="Hidden" description="Not bookable for now" />
                    </div>
                </Section>

                <div className="sticky bottom-0 -mx-4 flex justify-end gap-2 border-t-2 border-kerb bg-kerb-soft/95 px-4 py-4 backdrop-blur sm:mx-0 sm:rounded-panel sm:border-2">
                    <Button variant="ghost" to="/agency/vehicles">Cancel</Button>
                    <Button type="submit" variant="dark">{isEdit ? "Save changes" : "Add vehicle"}</Button>
                </div>
            </form>
        </>
    );
}
