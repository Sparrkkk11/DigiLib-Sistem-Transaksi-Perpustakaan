import { Outlet, useLocation } from "react-router-dom";
import { useMotionValue } from "framer-motion";
import Navbar from "../components/fragments/public/Navbar";
import Footer from "../components/fragments/public/Footer";

const PublicLayout = () => {
    const { pathname } = useLocation();
    const heroProgress = useMotionValue(0);
    const isHome = pathname === "/";
    const navbar = <Navbar hideUntilScroll={isHome} showHomeLinks={isHome} heroProgress={heroProgress} />;

    return (
        <div className="flex min-h-screen flex-col bg-[#F6F4EE] font-sans">
            {!isHome && navbar}
            <main className="flex-1">
                <Outlet context={{ heroProgress, navbar: isHome ? navbar : null }} />
            </main>
            <Footer />
        </div>
    );
};

export default PublicLayout;
