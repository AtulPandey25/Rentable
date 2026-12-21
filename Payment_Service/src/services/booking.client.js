const BOOKING_TIMEOUT_MS=3000;

export class BookingUnavailableError extends Error{
    constructor(message="Booking service unavailable"){
        super(message);
        this.name="BookingUnavailableError";
    }
}


const callBooking = async (path, { method = "GET", body } = {}) => {
    const headers = { "x-internal-key": process.env.INTERNAL_API_KEY };
    if (body !== undefined) headers["Content-Type"] = "application/json";

    let response;
    try {
        response = await fetch(`${process.env.BOOKING_SERVICE_URL}/internal/bookings${path}`, {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined,
            signal: AbortSignal.timeout(BOOKING_TIMEOUT_MS),
        });
    } catch (error) {
        throw new BookingUnavailableError(`Booking request failed: ${error.name}`);
    }
    if (response.status === 401) throw new Error("Booking rejected the internal key (check INTERNAL_API_KEY in both .env files)");
    if (response.status >= 500) throw new BookingUnavailableError(`Booking answered ${response.status}`);

    let data = null;
    try {
        data = await response.json();
    } catch {
        data = null;
    }
    return { status: response.status, data };
}

export const getBookingForPayment = async (bookingId) => {
    const { status, data } = await callBooking(`/${encodeURIComponent(bookingId)}`);
    if (status === 200 && data?.booking) return data.booking;
    if (status === 404 || status === 400) return null;
    throw new BookingUnavailableError(`Unexpected booking response ${status}`);
};


export const extendHold=async(bookingId)=>{
    const { status, data } = await callBooking(`/${encodeURIComponent(bookingId)}/extend-hold`,{method:"POST"});
    if(status==200) return { ok: true, extended: data.extended, holdExpiresAt: new Date(data.holdExpiresAt) };
    if (status === 409 || status === 404) return { ok: false, code: data?.code ?? "NOT_PAYABLE" };
    throw new BookingUnavailableError(`Unexpected extend-hold response ${status}`);
}

export const confirmBooking=async(bookingId,{paymentId,amount})=>{
    const {status,data} = await callBooking(`/${encodeURIComponent(bookingId)}/confirm`,{
        method:"POST",
        body:{paymentId,amount},
    });
    if(status===200) return { confirmed: true, rescued: Boolean(data?.rescued), alreadyConfirmed: Boolean(data?.alreadyConfirmed) };
    if (status === 409 || status === 404) return { confirmed: false, code: data?.code ?? "NOT_PAYABLE" };
    throw new BookingUnavailableError(`Unexpected confirm response ${status}`);
}