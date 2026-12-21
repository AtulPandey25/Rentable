import { CircleCheck, Loader2, RotateCcw } from "lucide-react";
import { Container } from "../../components/layout/PublicLayout.jsx";
import Button from "../../components/ui/Button.jsx";
import Plate, { bookingRef } from "../../components/ui/Plate.jsx";
import { Panel, InfoRow } from "../../components/ui/Misc.jsx";
import { paymentStatus } from "../../data/mock.js";
import { rupees, formatDateTime } from "../../utils/format.js";

// One page, three outcomes of GET /payments/:bookingId. Pick one with `view`:
//   "confirming": paid, waiting for the booking to be confirmed (poll)
//   "confirmed":  bookingConfirmed === true
//   "refunded":   payment arrived after the slot was taken, refund !== null
const VIEWS = {
    confirming: {
        icon: Loader2, iconClass: "animate-spin motion-reduce:animate-none", tone: "bg-plate",
        title: "Payment received. Confirming your booking.",
        text: "This usually takes a few seconds. You can keep this page open or check My bookings later.",
    },
    confirmed: {
        icon: CircleCheck, iconClass: "", tone: "bg-go text-paper",
        title: "You're booked.",
        text: "The agency has your booking. We'll show updates here and in My bookings when the vehicle is on its way.",
    },
    refunded: {
        icon: RotateCcw, iconClass: "", tone: "bg-asphalt text-plate",
        title: "This slot was taken before your payment arrived.",
        text: "Your full payment is being refunded to the account you paid from. It usually arrives within 5 to 7 working days.",
    },
};

export default function PaymentStatus() {
    const view = "confirmed";
    const v = VIEWS[view];
    const p = paymentStatus;

    return (
        <Container className="max-w-2xl">
            <div className="flex flex-col items-start">
                <span className={`flex size-16 items-center justify-center rounded-full ${v.tone}`}>
                    <v.icon size={30} strokeWidth={2.25} className={v.iconClass} aria-hidden="true" />
                </span>
                <h1 className="type-display mt-6 text-[40px] sm:text-[52px]">{v.title}</h1>
                <p className="mt-4 max-w-[50ch] text-lg text-muted">{v.text}</p>
            </div>

            <Panel className="mt-10 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-bold">Booking reference</h2>
                    <Plate size="lg">{bookingRef(p.bookingId)}</Plate>
                </div>
                <dl className="mt-4 divide-y-2 divide-kerb-soft border-t-2 border-kerb-soft text-[15px]">
                    <InfoRow label="Amount paid"><span className="tabular">{rupees(p.amount, { decimals: true })}</span></InfoRow>
                    <InfoRow label="Paid with">{p.method === "upi" ? "UPI" : p.method}</InfoRow>
                    <InfoRow label="Paid on">{formatDateTime(p.paidAt)}</InfoRow>
                    {view === "refunded" && <InfoRow label="Refund">{rupees(p.amount)}, on its way</InfoRow>}
                </dl>
            </Panel>

            <div className="mt-8 flex flex-wrap gap-3">
                <Button variant="dark" to={`/bookings/${p.bookingId}`}>View booking</Button>
                <Button variant="outline" to="/search">Find another vehicle</Button>
            </div>
        </Container>
    );
}
