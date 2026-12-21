import { Outlet } from "react-router";
import SiteHeader from "./SiteHeader.jsx";
import SiteFooter from "./SiteFooter.jsx";

// Customer-facing pages: header, page content, footer.
export default function PublicLayout() {
    return (
        <div className="flex min-h-dvh flex-col">
            <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-plate focus:px-4 focus:py-2 focus:font-semibold">
                Skip to content
            </a>
            <SiteHeader user={null} />
            <main id="main" className="flex-1">
                <Outlet />
            </main>
            <SiteFooter />
        </div>
    );
}

// Narrow page container used by most customer pages.
export function Container({ className = "", children }) {
    return <div className={`mx-auto max-w-7xl px-5 pt-10 sm:px-8 ${className}`}>{children}</div>;
}
