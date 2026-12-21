import Logo from "../../components/ui/Logo.jsx";
import Plate from "../../components/ui/Plate.jsx";

// Split screen for login / signup / password pages: brand panel + form.
export default function AuthShell({ title, description, children, footer }) {
    return (
        <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
            <div className="relative hidden flex-col justify-between overflow-hidden border-r-2 border-asphalt bg-plate p-10 lg:flex">
                <Logo />
                <div>
                    <div className="flex flex-col items-start gap-4">
                        <Plate size="xl" className="-rotate-2">MH12 RT 4471</Plate>
                        <Plate size="xl" className="ml-16 rotate-1">KA03 RM 2208</Plate>
                        <Plate size="xl" className="ml-6 -rotate-1">DL01 RC 9134</Plate>
                    </div>
                    <p className="type-display mt-12 max-w-[14ch] text-[48px]">Your next ride is a few streets away.</p>
                </div>
                <p className="text-sm text-asphalt-soft">Self-drive cars, bikes and scooters from local agencies.</p>
            </div>

            <main id="main" className="flex flex-col px-5 py-8 sm:px-10">
                <div className="lg:hidden"><Logo /></div>
                <div className="m-auto w-full max-w-[400px] py-10">
                    <h1 className="text-[34px] font-extrabold">{title}</h1>
                    {description && <p className="mt-2 text-[17px] text-muted">{description}</p>}
                    <div className="mt-8">{children}</div>
                    {footer && <div className="mt-8 border-t-2 border-kerb pt-6 text-[15px] text-muted">{footer}</div>}
                </div>
            </main>
        </div>
    );
}
