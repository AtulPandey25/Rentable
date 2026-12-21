// Sample data so every screen renders. Shapes follow the real API responses;
// replace each import with data fetched from the services.

export const vehicles = [
    {
        id: "8f1c2a10-0000-4000-8000-000000000001",
        type: "CAR", brand: "Maruti Suzuki", model: "Swift", year: 2023,
        seats: 5, transmission: "Manual", fuel: "Petrol",
        registrationNumber: "MH12 RT 4471",
        hourlyRate: 12000, dailyRate: 180000, weeklyRate: 1050000, monthlyRate: null,
        distanceKm: 1.4, deliveryAvailable: true,
        agency: { id: "a1", name: "Deccan Self Drive", area: "Kothrud, Pune" },
    },
    {
        id: "8f1c2a10-0000-4000-8000-000000000002",
        type: "BIKE", brand: "Royal Enfield", model: "Classic 350", year: 2024,
        seats: 2, transmission: "Manual", fuel: "Petrol",
        registrationNumber: "MH12 RB 0907",
        hourlyRate: 9000, dailyRate: 120000, weeklyRate: 700000, monthlyRate: 2200000,
        distanceKm: 2.1, deliveryAvailable: true,
        agency: { id: "a2", name: "Ride Easy Rentals", area: "Baner, Pune" },
    },
    {
        id: "8f1c2a10-0000-4000-8000-000000000003",
        type: "SCOOTER", brand: "Honda", model: "Activa 6G", year: 2023,
        seats: 2, transmission: "Automatic", fuel: "Petrol",
        registrationNumber: "MH12 RS 1288",
        hourlyRate: 4000, dailyRate: 50000, weeklyRate: 300000, monthlyRate: 900000,
        distanceKm: 0.6, deliveryAvailable: false,
        agency: { id: "a2", name: "Ride Easy Rentals", area: "Baner, Pune" },
    },
    {
        id: "8f1c2a10-0000-4000-8000-000000000004",
        type: "CAR", brand: "Mahindra", model: "XUV700", year: 2024,
        seats: 7, transmission: "Automatic", fuel: "Diesel",
        registrationNumber: "MH14 RK 7720",
        hourlyRate: null, dailyRate: 420000, weeklyRate: 2500000, monthlyRate: null,
        distanceKm: 4.8, deliveryAvailable: true,
        agency: { id: "a1", name: "Deccan Self Drive", area: "Kothrud, Pune" },
    },
    {
        id: "8f1c2a10-0000-4000-8000-000000000005",
        type: "CAR", brand: "Hyundai", model: "Creta", year: 2022,
        seats: 5, transmission: "Automatic", fuel: "Petrol",
        registrationNumber: "MH12 RN 3052",
        hourlyRate: 22000, dailyRate: 300000, weeklyRate: 1800000, monthlyRate: null,
        distanceKm: 3.3, deliveryAvailable: true,
        agency: { id: "a3", name: "Sahyadri Wheels", area: "Viman Nagar, Pune" },
    },
    {
        id: "8f1c2a10-0000-4000-8000-000000000006",
        type: "BIKE", brand: "Bajaj", model: "Pulsar NS200", year: 2023,
        seats: 2, transmission: "Manual", fuel: "Petrol",
        registrationNumber: "MH12 RP 5518",
        hourlyRate: 7000, dailyRate: 90000, weeklyRate: 550000, monthlyRate: null,
        distanceKm: 5.6, deliveryAvailable: false,
        agency: { id: "a3", name: "Sahyadri Wheels", area: "Viman Nagar, Pune" },
    },
];

export const vehicleTypes = [
    { value: "CAR", label: "Cars", from: 180000 },
    { value: "BIKE", label: "Bikes", from: 90000 },
    { value: "SCOOTER", label: "Scooters", from: 50000 },
    { value: "OTHER", label: "Vans and more", from: 350000 },
];

export const agencies = [
    { id: "a1", name: "Deccan Self Drive", area: "Kothrud, Pune", distanceKm: 1.4, availableVehicles: 14, status: "ACTIVE", members: 3, contactEmail: "desk@deccanselfdrive.in", contactPhone: "+91 98220 41177", address: "Plot 18, Paud Road, Kothrud, Pune 411038", createdAt: "2026-12-09T10:12:00Z" },
    { id: "a2", name: "Ride Easy Rentals", area: "Baner, Pune", distanceKm: 2.1, availableVehicles: 22, status: "ACTIVE", members: 2, contactEmail: "hello@rideeasy.in", contactPhone: "+91 90110 23456", address: "Shop 4, Baner Road, Pune 411045", createdAt: "2026-12-10T08:30:00Z" },
    { id: "a3", name: "Sahyadri Wheels", area: "Viman Nagar, Pune", distanceKm: 3.3, availableVehicles: 9, status: "SUSPENDED", members: 1, contactEmail: "ops@sahyadriwheels.com", contactPhone: "+91 97640 88120", address: "Lane 7, Viman Nagar, Pune 411014", createdAt: "2026-12-11T15:45:00Z" },
];

// A quote / booking price, as returned by POST /bookings/quote
export const sampleQuote = {
    fulfilment: "DELIVERY",
    startAt: "2026-12-26T04:30:00Z",
    endAt: "2026-12-27T10:30:00Z",
    billedHours: 30,
    priceBreakdown: { months: 0, weeks: 0, days: 1, hours: 6, rates: { hourly: 12000, daily: 180000, weekly: 1050000, monthly: null } },
    subtotal: 252000,
    deliveryFee: 20000,
    totalAmount: 272000,
};

export const myBookings = [
    {
        id: "b7a10000-0000-4000-8000-000000000101", status: "PENDING_PAYMENT",
        vehicle: vehicles[0], agencyName: "Deccan Self Drive", fulfilment: "DELIVERY",
        startAt: "2026-12-26T04:30:00Z", endAt: "2026-12-27T10:30:00Z",
        totalAmount: 272000, holdExpiresAt: "2026-12-22T09:14:00Z",
    },
    {
        id: "b7a10000-0000-4000-8000-000000000102", status: "BOOKED",
        vehicle: vehicles[1], agencyName: "Ride Easy Rentals", fulfilment: "PICKUP",
        startAt: "2026-12-24T03:30:00Z", endAt: "2026-12-25T03:30:00Z",
        totalAmount: 120000,
    },
    {
        id: "b7a10000-0000-4000-8000-000000000103", status: "OUT_FOR_DELIVERY",
        vehicle: vehicles[4], agencyName: "Sahyadri Wheels", fulfilment: "DELIVERY",
        startAt: "2026-12-22T06:30:00Z", endAt: "2026-12-23T06:30:00Z",
        totalAmount: 320000,
    },
    {
        id: "b7a10000-0000-4000-8000-000000000104", status: "RETURNED",
        vehicle: vehicles[2], agencyName: "Ride Easy Rentals", fulfilment: "PICKUP",
        startAt: "2026-12-14T04:30:00Z", endAt: "2026-12-14T12:30:00Z",
        totalAmount: 32000,
    },
    {
        id: "b7a10000-0000-4000-8000-000000000105", status: "CANCELLED",
        vehicle: vehicles[3], agencyName: "Deccan Self Drive", fulfilment: "DELIVERY",
        startAt: "2026-12-12T04:30:00Z", endAt: "2026-12-14T04:30:00Z",
        totalAmount: 860000, cancelledByAgency: false,
        refund: { amount: 774000, status: "PROCESSED" },
    },
];

// Full detail of one booking, as returned by GET /bookings/:id
export const bookingDetail = {
    id: "b7a10000-0000-4000-8000-000000000102",
    status: "BOOKED",
    vehicle: { ...vehicles[4] },
    agency: { id: "a3", name: "Sahyadri Wheels" },
    fulfilment: "DELIVERY",
    startAt: "2026-12-22T06:30:00Z",
    endAt: "2026-12-23T06:30:00Z",
    billedHours: 24,
    priceBreakdown: { months: 0, weeks: 0, days: 1, hours: 0, rates: { hourly: 22000, daily: 300000, weekly: 1800000, monthly: null } },
    subtotal: 300000,
    deliveryFee: 20000,
    totalAmount: 320000,
    delivery: { address: "Flat 1203, Tower B, Amanora Park Town, Hadapsar, Pune 411028", note: "Call at the main gate, security won't let vehicles in." },
    contactPhone: "+91 98765 43210",
    timeline: {
        createdAt: "2026-12-20T13:02:00Z", bookedAt: "2026-12-20T13:06:00Z",
        outForDeliveryAt: null, deliveredAt: null,
        returnRequestedAt: null, outForCollectionAt: null, returnedAt: null, cancelledAt: null,
    },
};

export const paymentStatus = {
    bookingId: "b7a10000-0000-4000-8000-000000000101",
    status: "CAPTURED",
    amount: 272000,
    method: "upi",
    paidAt: "2026-12-22T09:03:00Z",
    bookingConfirmed: true,
    refund: null,
};

// Agency staff view (GET /agency/bookings)
export const agencyBookings = [
    { id: "b7a10000-0000-4000-8000-000000000201", status: "BOOKED", overdue: false, fulfilment: "DELIVERY", vehicle: vehicles[0], startAt: "2026-12-22T06:30:00Z", endAt: "2026-12-23T06:30:00Z", totalAmount: 200000, customerName: "Neha Kulkarni", contactPhone: "+91 98765 43210", delivery: { address: "Amanora Park Town, Hadapsar" } },
    { id: "b7a10000-0000-4000-8000-000000000202", status: "OUT_FOR_DELIVERY", overdue: false, fulfilment: "DELIVERY", vehicle: vehicles[3], startAt: "2026-12-22T05:30:00Z", endAt: "2026-12-24T05:30:00Z", totalAmount: 860000, customerName: "Arjun Mehta", contactPhone: "+91 99230 11845", delivery: { address: "Magarpatta City, Hadapsar" } },
    { id: "b7a10000-0000-4000-8000-000000000203", status: "BOOKED", overdue: false, fulfilment: "PICKUP", vehicle: vehicles[1], startAt: "2026-12-22T08:30:00Z", endAt: "2026-12-22T14:30:00Z", totalAmount: 54000, customerName: "Rohan Patil", contactPhone: "+91 90284 66721", delivery: null },
    { id: "b7a10000-0000-4000-8000-000000000204", status: "DELIVERED", overdue: true, fulfilment: "DELIVERY", vehicle: vehicles[4], startAt: "2026-12-20T04:30:00Z", endAt: "2026-12-21T16:30:00Z", totalAmount: 450000, customerName: "Sana Shaikh", contactPhone: "+91 98500 31297", delivery: { address: "Kalyani Nagar" } },
    { id: "b7a10000-0000-4000-8000-000000000205", status: "RETURN_REQUESTED", overdue: false, fulfilment: "DELIVERY", vehicle: vehicles[2], startAt: "2026-12-21T04:30:00Z", endAt: "2026-12-23T04:30:00Z", totalAmount: 100000, customerName: "Kabir Joshi", contactPhone: "+91 93250 70412", delivery: { address: "Aundh" } },
    { id: "b7a10000-0000-4000-8000-000000000206", status: "RETURNED", overdue: false, fulfilment: "PICKUP", vehicle: vehicles[5], startAt: "2026-12-19T04:30:00Z", endAt: "2026-12-19T12:30:00Z", totalAmount: 56000, customerName: "Isha Deshmukh", contactPhone: null, delivery: null },
];

export const agencyVehicles = vehicles.slice(0, 5).map((v, i) => ({
    ...v,
    status: ["ACTIVE", "ACTIVE", "INACTIVE", "ACTIVE", "BLOCKED"][i],
    images: i === 2 ? 0 : 3 + i,
    upcomingBookings: [3, 1, 0, 2, 0][i],
}));

export const members = [
    { userId: "u-101", name: "Pranav Gokhale", email: "pranav@deccanselfdrive.in", addedAt: "2026-12-09T10:12:00Z" },
    { userId: "u-102", name: "Meera Iyer", email: "meera@deccanselfdrive.in", addedAt: "2026-12-12T07:40:00Z" },
    { userId: "u-103", name: "Faiz Ansari", email: "faiz@deccanselfdrive.in", addedAt: "2026-12-18T11:05:00Z" },
];

export const adminVehicles = vehicles.map((v, i) => ({
    ...v,
    status: ["ACTIVE", "ACTIVE", "ACTIVE", "BLOCKED", "ACTIVE", "INACTIVE"][i],
    reports: [0, 0, 1, 3, 0, 0][i],
}));

// GET /admin/vehicles/:id
export const adminVehicleDetail = {
    ...adminVehicles[3],
    createdAt: "2026-10-04T09:30:00.000Z",
    updatedAt: "2026-12-20T15:10:00.000Z",
    agency: { id: "a1", name: "Deccan Self Drive", area: "Kothrud, Pune", contactPhone: "+91 98220 41870", status: "ACTIVE" },
    images: [
        { id: "img1", url: null, isCover: true },
        { id: "img2", url: null, isCover: false },
        { id: "img3", url: null, isCover: false },
        { id: "img4", url: null, isCover: false },
    ],
    reportList: [
        { id: "r1", reason: "Photos don't match the vehicle delivered", createdAt: "2026-12-19T11:20:00.000Z" },
        { id: "r2", reason: "Registration number on the plate is different", createdAt: "2026-12-18T08:05:00.000Z" },
        { id: "r3", reason: "Photo shows a different model", createdAt: "2026-12-15T17:40:00.000Z" },
    ],
};

// GET /auth/me
export const currentUser = {
    userId: "5b7d2c90-0000-4000-8000-000000000001",
    name: "Neha Kulkarni",
    role: "customer",
    email: "neha.kulkarni@example.com",
    phone: "+919876543210",
    mustChangePassword: false,
    createdAt: "2026-08-14T10:12:00.000Z",
};
