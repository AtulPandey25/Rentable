import { Link } from "react-router";

const VARIANTS = {
    primary: "bg-plate text-asphalt border-2 border-asphalt hover:bg-plate-deep",
    dark: "bg-asphalt text-paper border-2 border-asphalt hover:bg-asphalt-soft",
    outline: "bg-paper text-asphalt border-2 border-asphalt hover:bg-plate-soft",
    ghost: "bg-transparent text-asphalt border-2 border-transparent hover:bg-kerb-soft",
    danger: "bg-paper text-stop border-2 border-stop hover:bg-stop-soft",
};

const SIZES = {
    sm: "h-9 px-4 text-sm gap-1.5",
    md: "h-11 px-5 text-[15px] gap-2",
    lg: "h-14 px-7 text-lg gap-2.5",
};

// Renders a <Link> when `to` is given, an <a> for `href`, otherwise a <button>.
export default function Button({
    variant = "primary", size = "md", to, href, type = "button", icon: Icon, iconAfter: IconAfter,
    full = false, disabled = false, className = "", children, ...rest
}) {
    const classes = `inline-flex select-none items-center justify-center rounded-full font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${VARIANTS[variant]} ${SIZES[size]} ${full ? "w-full" : ""} ${className}`;
    const content = (
        <>
            {Icon && <Icon size={size === "lg" ? 20 : 17} strokeWidth={2.25} aria-hidden="true" />}
            {children}
            {IconAfter && <IconAfter size={size === "lg" ? 20 : 17} strokeWidth={2.25} aria-hidden="true" />}
        </>
    );

    if (to) return <Link to={to} className={classes} {...rest}>{content}</Link>;
    if (href) return <a href={href} className={classes} {...rest}>{content}</a>;
    return <button type={type} disabled={disabled} className={classes} {...rest}>{content}</button>;
}
