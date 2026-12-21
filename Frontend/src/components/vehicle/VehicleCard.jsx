import { Link } from "react-router";
import { MapPin, Truck, Users, Cog } from "lucide-react";
import VehicleArt from "../ui/VehicleArt.jsx";
import { rupees, formatKm } from "../../utils/format.js";

// Search result card. The registration number is never shown before payment.
export default function VehicleCard({ vehicle }) {
    const { id, type, brand, model, year, seats, transmission, dailyRate, hourlyRate, distanceKm, deliveryAvailable, agency, imageUrl } = vehicle;
    return (
        <article className="group relative flex flex-col">
            <VehicleArt type={type} src={imageUrl} alt={`${brand} ${model}`} />
            <div className="mt-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h3 className="truncate text-xl font-bold">
                        <Link to={`/vehicles/${id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                            {brand} {model}
                        </Link>
                    </h3>
                    <p className="mt-0.5 truncate text-[15px] text-muted">{agency.name}</p>
                </div>
                <p className="shrink-0 text-right">
                    <span className="tabular text-xl font-bold">{rupees(dailyRate)}</span>
                    <span className="block text-[13px] text-muted">per day</span>
                </p>
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-asphalt-soft">
                <li className="inline-flex items-center gap-1.5"><MapPin size={15} aria-hidden="true" />{formatKm(distanceKm)} away</li>
                <li className="inline-flex items-center gap-1.5"><Users size={15} aria-hidden="true" />{seats} seats</li>
                <li className="inline-flex items-center gap-1.5"><Cog size={15} aria-hidden="true" />{transmission}</li>
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
                {deliveryAvailable && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-plate-soft px-3 py-1 text-[13px] font-semibold">
                        <Truck size={14} aria-hidden="true" /> Doorstep delivery
                    </span>
                )}
                {hourlyRate && (
                    <span className="inline-flex items-center rounded-full bg-kerb-soft px-3 py-1 text-[13px] font-semibold text-asphalt-soft">
                        From {rupees(hourlyRate)} an hour
                    </span>
                )}
                <span className="inline-flex items-center rounded-full bg-kerb-soft px-3 py-1 text-[13px] font-semibold text-asphalt-soft">{year}</span>
            </div>
        </article>
    );
}
