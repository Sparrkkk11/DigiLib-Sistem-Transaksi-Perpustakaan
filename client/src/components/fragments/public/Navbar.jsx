import { useState } from "react";
import { Link } from "react-router-dom";
import { motion as Motion, useMotionValueEvent, useReducedMotion, useTransform } from "framer-motion";
import { Menu, X } from "lucide-react";
import LogoHijau from "../../../assets/logoHijau.png";

const navLinkClasses = "inline-flex min-h-11 items-center justify-center rounded-full px-3 py-2.5 text-sm font-semibold text-[#3d4b43] no-underline transition-colors duration-200 hover:bg-[#e3ede6] hover:text-[#1f5a3d] md:px-4 md:py-3";

const Navbar = ({ hideUntilScroll = true, showHomeLinks = false, heroProgress }) => {
    const reduceMotion = useReducedMotion();
    const [hasScrolled, setHasScrolled] = useState(() => heroProgress.get() > 0);
    const [menuOpen, setMenuOpen] = useState(false);
    // Reveal alongside the hero; finish as its details become fully visible.
    const opacity = useTransform(heroProgress, [0, 0.64], [0, 1]);
    const y = useTransform(heroProgress, [0, 0.64], ["-100%", "0%"]);
    const alwaysVisible = !hideUntilScroll || reduceMotion;
    const visible = alwaysVisible || hasScrolled;

    useMotionValueEvent(heroProgress, "change", (value) => {
        setHasScrolled(value > 0);
        if (value <= 0.1) setMenuOpen(false);
    });

    return (
        <Motion.header className={`z-50 border-b border-[#e4e1d6]/80 bg-[#f6f4ee]/95 font-jakarta text-[#14231b] backdrop-blur-md [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-4 [&_a:focus-visible]:outline-[#1f5a3d] ${hideUntilScroll ? "absolute inset-x-0 top-0" : "relative"}`}
            style={{ opacity: alwaysVisible ? 1 : opacity, y: alwaysVisible ? 0 : y }}
            aria-hidden={!visible} inert={!visible}>
            <div className={`mx-auto flex w-[calc(100%-32px)] items-center justify-between gap-3 py-3.5 sm:w-[calc(100%-48px)] md:w-[calc(100%-64px)] md:py-5 ${showHomeLinks ? "max-w-310" : "max-w-294"}`}>
                <Link to="/" onClick={() => setMenuOpen(false)} className="inline-flex items-center gap-2.5 text-base font-extrabold tracking-[-0.01em] text-[#14231b] no-underline md:gap-3 md:text-lg" aria-label="DigiLib — Beranda">
                    <img src={LogoHijau} alt="" className="h-8 w-auto md:h-10" />
                    <span>Digi<span className="text-[#1f5a3d]">Lib</span></span>
                </Link>
                {showHomeLinks && (
                    <>
                        <nav aria-label="Navigasi utama" className="hidden items-center gap-2 md:flex">
                            <a href="/#koleksi" className={navLinkClasses}>Tentang</a>
                            <a href="/#manfaat" className={navLinkClasses}>Manfaat</a>
                            <a href="/#kontak" className={navLinkClasses}>Jam Layanan</a>
                            <Link to="/login-user" className="ml-2 inline-flex min-h-11 items-center justify-center rounded-full bg-[#1f5a3d] px-6 py-3 text-sm font-bold text-white no-underline transition-colors duration-200 hover:bg-[#163f2b]">Masuk</Link>
                        </nav>
                        <div className="flex items-center gap-2 md:hidden">
                            <Link to="/login-user" className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#1f5a3d] px-4 py-2 text-xs font-bold text-white no-underline transition-colors hover:bg-[#163f2b]">Masuk</Link>
                            <button
                                type="button"
                                aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
                                aria-expanded={menuOpen}
                                onClick={() => setMenuOpen((open) => !open)}
                                className="inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-[#cfcbbd] bg-white text-[#14231b]"
                            >
                                {menuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
                            </button>
                        </div>
                    </>
                )}
            </div>
            {showHomeLinks && menuOpen && (
                <nav aria-label="Navigasi mobile" className="flex flex-col gap-1 border-t border-[#e4e1d6] bg-[#fbfaf6] px-4 py-3 md:hidden">
                    <a href="/#koleksi" onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center rounded-xl px-3.5 text-sm font-semibold text-[#3d4b43] hover:bg-[#e3ede6] hover:text-[#1f5a3d]">Tentang</a>
                    <a href="/#manfaat" onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center rounded-xl px-3.5 text-sm font-semibold text-[#3d4b43] hover:bg-[#e3ede6] hover:text-[#1f5a3d]">Manfaat</a>
                    <a href="/#kontak" onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center rounded-xl px-3.5 text-sm font-semibold text-[#3d4b43] hover:bg-[#e3ede6] hover:text-[#1f5a3d]">Jam Layanan</a>
                </nav>
            )}
        </Motion.header>
    );
};

export default Navbar;
