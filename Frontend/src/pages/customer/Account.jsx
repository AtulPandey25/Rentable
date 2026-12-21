import { UserRound, Mail, KeyRound, LogOut, CalendarCheck, CircleAlert, CircleCheck } from "lucide-react";
import { Container } from "../../components/layout/PublicLayout.jsx";
import Button from "../../components/ui/Button.jsx";
import { Field, Input } from "../../components/ui/Field.jsx";
import { PageHeader, Panel, Notice } from "../../components/ui/Misc.jsx";
import { currentUser } from "../../data/mock.js";
import { formatMonthYear } from "../../utils/format.js";

// "+919876543210" -> "98765 43210" for the input
const localPhone = (phone) => (phone ? `${phone.slice(3, 8)} ${phone.slice(8)}` : "");

const initials = (name) => name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

// GET /auth/me fills this page, PATCH /auth/me saves it.
export default function Account() {
    const u = currentUser;

    return (
        <Container className="max-w-5xl">
            <PageHeader title="Your account" description="Your details are shared with an agency only when you book with them." />

            <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
                <Panel className="bg-paper p-5 sm:p-7">
                    <div className="flex items-center gap-4">
                        <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-plate text-xl font-extrabold" aria-hidden="true">
                            {initials(u.name)}
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-xl font-bold">{u.name}</p>
                            <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-muted">
                                <CalendarCheck size={15} aria-hidden="true" />On Rentable since {formatMonthYear(u.createdAt)}
                            </p>
                        </div>
                    </div>

                    {/* Show one of these after saving */}
                    <Notice tone="success" icon={CircleCheck} className="mt-6 hidden">Your details are saved.</Notice>
                    <Notice tone="error" icon={CircleAlert} className="mt-6 hidden">Enter a valid 10 digit mobile number.</Notice>

                    <form className="mt-6 flex flex-col gap-5 border-t-2 border-kerb-soft pt-6" aria-label="Your details">
                        <Field label="Full name" htmlFor="name">
                            <Input id="name" name="name" autoComplete="name" icon={UserRound} defaultValue={u.name} maxLength={100} />
                        </Field>
                        <Field label="Mobile number" htmlFor="phone" optional hint="We fill this in for you at checkout. The agency calls it at handover.">
                            <div className="flex">
                                <span className="flex h-12 items-center rounded-l-field border-2 border-r-0 border-kerb bg-kerb-soft px-3 font-semibold text-asphalt-soft">+91</span>
                                <Input id="phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" defaultValue={localPhone(u.phone)} placeholder="98765 43210" className="min-w-0 flex-1 rounded-l-none" />
                            </div>
                        </Field>
                        <Field label="Email" htmlFor="email" hint="You log in with this. It can't be changed here.">
                            <Input id="email" type="email" icon={Mail} value={u.email} readOnly disabled className="cursor-not-allowed bg-kerb-soft text-muted" />
                        </Field>
                        <div className="flex flex-wrap gap-3">
                            <Button type="submit" variant="dark">Save changes</Button>
                            <Button type="reset" variant="ghost">Undo changes</Button>
                        </div>
                    </form>
                </Panel>

                <div className="flex flex-col gap-6">
                    <Panel className="bg-paper p-5 sm:p-6">
                        <h2 className="text-lg font-bold">Password</h2>
                        <p className="mt-1 text-[15px] text-muted">Changing it logs you out on every device.</p>
                        <Button variant="outline" icon={KeyRound} full className="mt-4" to="/account/password">Change password</Button>
                    </Panel>

                    <Panel tone="soft" className="p-5 sm:p-6">
                        <h2 className="text-lg font-bold">Your bookings</h2>
                        <p className="mt-1 text-[15px] text-asphalt-soft">See upcoming rentals, cancel, or ask for a return.</p>
                        <Button variant="dark" full className="mt-4" to="/bookings">My bookings</Button>
                    </Panel>

                    <Button variant="ghost" icon={LogOut} className="self-start">Log out</Button>
                </div>
            </div>
        </Container>
    );
}
