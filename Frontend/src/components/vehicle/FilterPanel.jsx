import { Checkbox, Field, Input, Select } from "../ui/Field.jsx";
import Button from "../ui/Button.jsx";

// Search filters. Mirrors GET /catalog/vehicles query params: type, minRate, maxRate, seats, radiusKm, sortBy.
export default function FilterPanel() {
    return (
        <form className="flex flex-col gap-7" aria-label="Filters">
            <fieldset>
                <legend className="mb-3 text-[15px] font-bold">Vehicle type</legend>
                <div className="flex flex-col gap-2.5">
                    <Checkbox name="type" label="Cars" defaultChecked />
                    <Checkbox name="type" label="Bikes" />
                    <Checkbox name="type" label="Scooters" />
                    <Checkbox name="type" label="Vans and more" />
                </div>
            </fieldset>

            <fieldset>
                <legend className="mb-3 text-[15px] font-bold">Price per day</legend>
                <div className="grid grid-cols-2 gap-2">
                    <Field label="Min" htmlFor="minRate"><Input id="minRate" name="minRate" inputMode="numeric" placeholder="₹500" /></Field>
                    <Field label="Max" htmlFor="maxRate"><Input id="maxRate" name="maxRate" inputMode="numeric" placeholder="₹5,000" /></Field>
                </div>
            </fieldset>

            <Field label="Seats" htmlFor="seats">
                <Select id="seats" name="seats" defaultValue="">
                    <option value="">Any</option>
                    <option value="2">2 or more</option>
                    <option value="5">5 or more</option>
                    <option value="7">7 or more</option>
                </Select>
            </Field>

            <Field label="Distance" htmlFor="radiusKm">
                <Select id="radiusKm" name="radiusKm" defaultValue="10">
                    <option value="3">Within 3 km</option>
                    <option value="10">Within 10 km</option>
                    <option value="25">Within 25 km</option>
                    <option value="50">Within 50 km</option>
                </Select>
            </Field>

            <fieldset>
                <legend className="mb-3 text-[15px] font-bold">Handover</legend>
                <Checkbox name="delivery" label="Doorstep delivery available" />
            </fieldset>

            <div className="flex gap-2">
                <Button type="submit" variant="dark" full>Apply filters</Button>
                <Button type="reset" variant="ghost">Clear</Button>
            </div>
        </form>
    );
}
