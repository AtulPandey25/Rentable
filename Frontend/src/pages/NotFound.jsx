import { Container } from "../components/layout/PublicLayout.jsx";
import Plate from "../components/ui/Plate.jsx";
import Button from "../components/ui/Button.jsx";

export default function NotFound() {
    return (
        <Container className="flex max-w-3xl flex-col items-start py-16">
            <Plate size="xl" className="-rotate-2">404 NO ROAD</Plate>
            <h1 className="type-display mt-10 text-[44px] sm:text-[60px]">This page doesn't exist.</h1>
            <p className="mt-4 max-w-[46ch] text-lg text-muted">The link may be old or mistyped. Search for a vehicle or go to your bookings.</p>
            <div className="mt-8 flex flex-wrap gap-3">
                <Button variant="dark" to="/search">Find a vehicle</Button>
                <Button variant="outline" to="/bookings">My bookings</Button>
            </div>
        </Container>
    );
}
