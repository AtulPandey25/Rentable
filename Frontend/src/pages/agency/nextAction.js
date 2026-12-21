// The one button staff need next for a booking, matching the Booking_Service transitions.
// `action` is the URL segment: PATCH /agency/bookings/:id/<action>

export const nextAction = (b) => {
    const delivery = b.fulfilment === "DELIVERY";
    switch (b.status) {
        case "BOOKED":
            return delivery ? { action: "out-for-delivery", label: "Send out for delivery" } : { action: "delivered", label: "Mark picked up" };
        case "OUT_FOR_DELIVERY":
            return { action: "delivered", label: "Mark delivered" };
        case "DELIVERED":
            if (!delivery) return { action: "returned", label: "Mark returned" };
            return b.overdue ? { action: "out-for-collection", label: "Go and collect" } : null;
        case "RETURN_REQUESTED":
            return delivery ? { action: "out-for-collection", label: "Go and collect" } : { action: "returned", label: "Mark returned" };
        case "OUT_FOR_COLLECTION":
            return { action: "returned", label: "Mark returned" };
        default:
            return null;
    }
};
