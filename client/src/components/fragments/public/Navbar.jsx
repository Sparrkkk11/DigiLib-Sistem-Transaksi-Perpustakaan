import { useState } from "react";
import { Link } from "react-router-dom";
import { motion as Motion, useMotionValueEvent, useReducedMotion, useTransform } from "framer-motion";
import LogoHijau from "../../../assets/logoHijau.png";

const navLinkClasses = "inline-flex min-h-11 items-center justify-center rounded-full px-2 py-2.5 text-xs font-semibold text-[#3d4b43] no-underline transition-colors duration-200 hover:bg-[#e3ede6] hover:text-[#1f5a3d] md:px-4 md:py-3 md:text-sm";

const Navbar = ({ hideUntilScroll = true, showHomeLinks = false, heroProgress }) => {
    const reduceMotion = useReducedMotion();
    const [hasScrolled, setHasScrolled] = useState(() => heroProgress.get() > 0);
    // Reveal alongside the hero; finish as its details become fully visible.
    const opacity = useTransform(heroProgress, [0, 0.64], [0, 1]);
    const y = useTransform(heroProgress, [0, 0.64], ["-100%", "0%"]);
    const alwaysVisible = !hideUntilScroll || reduceMotion;
    const visible = alwaysVisible || hasScrolled;

    useMotionValueEvent(heroProgress, "change", (value) => {
        setHasScrolled(value > 0);
    });

    return (
        <Motion.header className={`z-50 bg-[#f6f4ee] font-jakarta text-[#14231b] [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-4 [&_a:focus-visible]:outline-[#1f5a3d] ${hideUntilScroll ? "absolute inset-x-0 top-0" : "relative"}`}
            style={{ opacity: alwaysVisible ? 1 : opacity, y: alwaysVisible ? 0 : y }}
            aria-hidden={!visible} inert={!visible}>
            <div className={`mx-auto flex w-[calc(100%-48px)] flex-wrap items-center justify-between gap-2 py-4 md:w-[calc(100%-64px)] md:gap-4 md:py-6 ${showHomeLinks ? "max-w-310" : "max-w-294"}`}>
                <Link to="/" className="inline-flex items-center gap-3 text-base font-extrabold tracking-[-0.01em] text-[#14231b] no-underline md:text-lg" aria-label="DigiLib SMEKDA — Beranda">
                    <img src={LogoHijau} alt="" className="h-8 w-auto md:h-10" />
                    <span>DigiLib <span className="text-[#1f5a3d]">SMEKDA</span></span>
                </Link>
                {showHomeLinks && (
                    <nav aria-label="Navigasi utama" className="flex w-full items-center justify-between gap-1 md:w-auto md:justify-normal md:gap-2">
                        <a href="/#koleksi" className={navLinkClasses}>Tentang</a>
                        <a href="/#manfaat" className={navLinkClasses}>Manfaat</a>
                        <a href="/#kontak" className={navLinkClasses}>Jam Layanan</a>
                        <Link to="/login-user" className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#1f5a3d] px-4 py-2.5 text-xs font-bold text-white no-underline transition-colors duration-200 hover:bg-[#163f2b] md:ml-2 md:px-6 md:py-3 md:text-sm">Masuk</Link>
                    </nav>
                )}
            </div>
        </Motion.header>
    );
};

export default Navbar;
