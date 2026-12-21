import { CarFront, Bike, Truck } from "lucide-react";

// Shows the vehicle photo when `src` is given (Cloudinary URL); otherwise a clean
// placeholder built from the vehicle type, so cards never show a broken image.

const ICONS = { CAR: CarFront, BIKE: Bike, SCOOTER: Bike, OTHER: Truck };

export default function VehicleArt({ type = "CAR", src, alt = "", className = "", rounded = "rounded-panel" }) {
    if (src) {
        return <img src={src} alt={alt} loading="lazy" className={`aspect-[4/3] w-full object-cover ${rounded} ${className}`} />;
    }
    const Icon = ICONS[type] ?? CarFront;
    return (
        <div
            role="img"
            aria-label={alt || "Vehicle photo coming soon"}
            className={`relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-plate-soft ${rounded} ${className}`}
        >
            <div className="absolute inset-x-0 bottom-[22%] road-line opacity-15" aria-hidden="true" />
            <Icon className="relative size-1/3 text-asphalt/80" strokeWidth={1.25} aria-hidden="true" />
        </div>
    );
}
