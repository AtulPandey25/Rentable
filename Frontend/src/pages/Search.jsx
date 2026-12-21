import { MapPin, CalendarDays, SlidersHorizontal, SearchX } from "lucide-react";
import { Container } from "../components/layout/PublicLayout.jsx";
import VehicleCard from "../components/vehicle/VehicleCard.jsx";
import FilterPanel from "../components/vehicle/FilterPanel.jsx";
import Button from "../components/ui/Button.jsx";
import { Input, Select } from "../components/ui/Field.jsx";
import { EmptyState, Pagination } from "../components/ui/Misc.jsx";
import { vehicles } from "../data/mock.js";

export default function Search() {
    const results = vehicles;

    return (
        <>
            {/* Search bar */}
            <div className="border-b-2 border-asphalt bg-plate">
                <form action="/search" className="mx-auto grid max-w-7xl gap-3 px-5 py-5 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_auto]" aria-label="Change search">
                    <Input name="where" icon={MapPin} defaultValue="Kothrud, Pune" aria-label="Where" className="border-asphalt" />
                    <Input name="start" type="datetime-local" step="3600" icon={CalendarDays} defaultValue="2026-12-26T10:00" aria-label="Pick-up" className="border-asphalt" />
                    <Input name="end" type="datetime-local" step="3600" icon={CalendarDays} defaultValue="2026-12-27T16:00" aria-label="Return" className="border-asphalt" />
                    <Button type="submit" variant="dark" className="h-12">Update</Button>
                </form>
            </div>

            <Container>
                <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
                    {/* Filters: sidebar on desktop, collapsible on mobile */}
                    <aside>
                        <div className="hidden lg:block">
                            <FilterPanel />
                        </div>
                        <details className="rounded-panel border-2 border-kerb lg:hidden">
                            <summary className="flex cursor-pointer list-none items-center gap-2 p-4 font-semibold [&::-webkit-details-marker]:hidden">
                                <SlidersHorizontal size={18} aria-hidden="true" /> Filters
                            </summary>
                            <div className="border-t-2 border-kerb p-4"><FilterPanel /></div>
                        </details>
                    </aside>

                    <section aria-labelledby="results-title">
                        <div className="flex flex-wrap items-end justify-between gap-4">
                            <div>
                                <h1 id="results-title" className="text-[30px] font-extrabold sm:text-[36px]">
                                    {results.length} vehicles near Kothrud
                                </h1>
                                <p className="mt-1 text-muted">Fri 26 Dec, 10:00 am to Sat 27 Dec, 4:00 pm</p>
                            </div>
                            <label className="flex items-center gap-2 text-sm font-semibold">
                                Sort by
                                <Select name="sortBy" defaultValue="distance" className="h-10 w-40 text-sm">
                                    <option value="distance">Nearest first</option>
                                    <option value="price">Lowest price</option>
                                </Select>
                            </label>
                        </div>

                        {results.length > 0 ? (
                            <>
                                <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
                                    {results.map((v) => <VehicleCard key={v.id} vehicle={v} />)}
                                </div>
                                <Pagination page={1} totalPages={3} total={34} label="vehicles" />
                            </>
                        ) : (
                            <div className="mt-8">
                                <EmptyState
                                    icon={SearchX}
                                    title="No vehicles free for these dates"
                                    text="Try a wider distance, different dates, or another vehicle type."
                                    action={<Button variant="outline">Search within 25 km</Button>}
                                />
                            </div>
                        )}
                    </section>
                </div>
            </Container>
        </>
    );
}
