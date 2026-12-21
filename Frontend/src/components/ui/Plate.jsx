// Indian commercial number plate: black text on yellow, with the blue "IND" strip.
// Used for vehicle registrations and as the visual form of booking references.

const SIZES = {
    sm: { box: "h-7 text-[13px]", strip: "w-4 text-[6px]", pad: "px-2" },
    md: { box: "h-9 text-base", strip: "w-5 text-[7px]", pad: "px-3" },
    lg: { box: "h-12 text-[22px]", strip: "w-6 text-[8px]", pad: "px-4" },
    xl: { box: "h-16 text-[30px]", strip: "w-8 text-[10px]", pad: "px-5" },
};

export default function Plate({ children, size = "md", className = "", title }) {
    const s = SIZES[size];
    return (
        <span
            title={title}
            className={`inline-flex shrink-0 items-stretch overflow-hidden rounded-plate border-2 border-asphalt bg-plate text-asphalt shadow-[inset_0_0_0_2px_var(--color-plate),inset_0_0_0_3px_rgba(35,33,28,.25)] ${s.box} ${className}`}
        >
            <span className={`flex flex-col items-center justify-center bg-info font-bold leading-none text-white ${s.strip}`} aria-hidden="true">
                IND
            </span>
            <span className={`type-plate flex items-center whitespace-nowrap ${s.pad}`}>{children}</span>
        </span>
    );
}

// Booking ids are UUIDs; customers see a short, plate-style reference instead.
export const bookingRef = (id) => `RB ${id.replace(/-/g, "").slice(-6).toUpperCase()}`;
