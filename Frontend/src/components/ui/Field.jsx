// Form building blocks. Inputs are uncontrolled here: add value/onChange when wiring them up.

const control =
    "w-full rounded-field border-2 border-kerb bg-paper px-3.5 text-[15px] text-asphalt placeholder:text-muted/70 transition-colors hover:border-asphalt-soft/40 focus:border-asphalt focus:outline-none aria-[invalid=true]:border-stop";

export function Field({ label, htmlFor, hint, error, optional = false, children, className = "" }) {
    return (
        <div className={`flex flex-col gap-1.5 ${className}`}>
            {label && (
                <label htmlFor={htmlFor} className="text-sm font-semibold text-asphalt">
                    {label}
                    {optional && <span className="ml-1.5 font-normal text-muted">(optional)</span>}
                </label>
            )}
            {children}
            {error ? (
                <p className="text-[13px] font-medium text-stop">{error}</p>
            ) : (
                hint && <p className="text-[13px] text-muted">{hint}</p>
            )}
        </div>
    );
}

export function Input({ className = "", icon: Icon, ...props }) {
    if (!Icon) return <input className={`${control} h-12 ${className}`} {...props} />;
    return (
        <div className="relative">
            <Icon size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input className={`${control} h-12 pl-10 ${className}`} {...props} />
        </div>
    );
}

export function Select({ className = "", children, ...props }) {
    return (
        <select className={`${control} select-chevron h-12 appearance-none pr-10 ${className}`} {...props}>
            {children}
        </select>
    );
}

export function Textarea({ className = "", rows = 3, ...props }) {
    return <textarea rows={rows} className={`${control} py-3 ${className}`} {...props} />;
}

// Big tappable choice (radio styled as a tile), e.g. Pickup vs Delivery.
export function ChoiceTile({ name, value, defaultChecked, title, description, icon: Icon }) {
    return (
        <label className="group relative flex cursor-pointer items-start gap-3 rounded-field border-2 border-kerb bg-paper p-4 transition-colors hover:border-asphalt-soft/40 has-[:checked]:border-asphalt has-[:checked]:bg-plate-soft">
            <input type="radio" name={name} value={value} defaultChecked={defaultChecked} className="peer sr-only" />
            {Icon && (
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-kerb-soft group-has-[:checked]:bg-plate">
                    <Icon size={19} strokeWidth={2.25} aria-hidden="true" />
                </span>
            )}
            <span>
                <span className="block font-semibold">{title}</span>
                {description && <span className="mt-0.5 block text-sm text-muted">{description}</span>}
            </span>
            <span className="absolute right-4 top-4 size-5 rounded-full border-2 border-kerb bg-paper peer-checked:border-[6px] peer-checked:border-asphalt" aria-hidden="true" />
        </label>
    );
}

export function Checkbox({ label, defaultChecked, name }) {
    return (
        <label className="flex cursor-pointer items-center gap-2.5 text-[15px]">
            <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-5 cursor-pointer rounded border-2 border-kerb accent-asphalt" />
            {label}
        </label>
    );
}
