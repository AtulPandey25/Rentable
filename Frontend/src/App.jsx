import { Routes, Route } from "react-router";
import PublicLayout from "./components/layout/PublicLayout.jsx";
import ConsoleLayout from "./components/layout/ConsoleLayout.jsx";

import Home from "./pages/Home.jsx";
import Search from "./pages/Search.jsx";
import VehicleDetail from "./pages/VehicleDetail.jsx";
import NotFound from "./pages/NotFound.jsx";

import Login from "./pages/auth/Login.jsx";
import Signup from "./pages/auth/Signup.jsx";
import ChangePassword from "./pages/auth/ChangePassword.jsx";
import ForgotPassword from "./pages/auth/ForgotPassword.jsx";
import ResetPassword from "./pages/auth/ResetPassword.jsx";

import Checkout from "./pages/customer/Checkout.jsx";
import PaymentStatus from "./pages/customer/PaymentStatus.jsx";
import MyBookings from "./pages/customer/MyBookings.jsx";
import Account from "./pages/customer/Account.jsx";
import BookingDetail from "./pages/customer/BookingDetail.jsx";

import Dashboard from "./pages/agency/Dashboard.jsx";
import AgencyBookingDetail from "./pages/agency/AgencyBookingDetail.jsx";
import Vehicles from "./pages/agency/Vehicles.jsx";
import VehicleForm from "./pages/agency/VehicleForm.jsx";
import AgencyProfile from "./pages/agency/AgencyProfile.jsx";

import Agencies from "./pages/admin/Agencies.jsx";
import AgencyForm from "./pages/admin/AgencyForm.jsx";
import AdminAgencyDetail from "./pages/admin/AdminAgencyDetail.jsx";
import CreateAgent from "./pages/admin/CreateAgent.jsx";
import VehicleReview from "./pages/admin/VehicleReview.jsx";
import AdminVehicleDetail from "./pages/admin/AdminVehicleDetail.jsx";

// Route map. Add your auth guards (customer / agent / admin) around the groups below.
export default function App() {
    return (
        <Routes>
            {/* Full-screen auth pages */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/account/password" element={<ChangePassword />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Public site and customer pages */}
            <Route element={<PublicLayout />}>
                <Route index element={<Home />} />
                <Route path="search" element={<Search />} />
                <Route path="vehicles/:id" element={<VehicleDetail />} />
                <Route path="checkout/:bookingId" element={<Checkout />} />
                <Route path="payment/:bookingId" element={<PaymentStatus />} />
                <Route path="bookings" element={<MyBookings />} />
                <Route path="bookings/:id" element={<BookingDetail />} />
                <Route path="account" element={<Account />} />
                <Route path="*" element={<NotFound />} />
            </Route>

            {/* Agency staff console */}
            <Route path="agency" element={<ConsoleLayout section="agency" />}>
                <Route index element={<Dashboard />} />
                <Route path="bookings/:id" element={<AgencyBookingDetail />} />
                <Route path="vehicles" element={<Vehicles />} />
                <Route path="vehicles/new" element={<VehicleForm />} />
                <Route path="vehicles/:id/edit" element={<VehicleForm />} />
                <Route path="profile" element={<AgencyProfile />} />
            </Route>

            {/* Platform admin console */}
            <Route path="admin" element={<ConsoleLayout section="admin" />}>
                <Route index element={<Agencies />} />
                <Route path="agencies/new" element={<AgencyForm />} />
                <Route path="agencies/:id" element={<AdminAgencyDetail />} />
                <Route path="agents/new" element={<CreateAgent />} />
                <Route path="vehicles" element={<VehicleReview />} />
                <Route path="vehicles/:id" element={<AdminVehicleDetail />} />
            </Route>
        </Routes>
    );
}
