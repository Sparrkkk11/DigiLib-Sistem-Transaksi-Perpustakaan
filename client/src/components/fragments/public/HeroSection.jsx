import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion as Motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Clock } from "lucide-react";
import BackgroundImage from "../../../assets/library1.jpeg";
import LogoPutih from "../../../assets/LogoPutih.png";

const buttonClasses = "inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border-[1.5px] text-[13px] font-bold no-underline transition-colors duration-200 focus-visible:outline-[3px] focus-visible:outline-offset-[5px] focus-visible:outline-[#c99732] md:min-h-13.5";
const detailButtonClasses = `${buttonClasses} px-4.5 py-3 md:px-7 md:py-3.5 md:text-[15px] md:max-[1101px]:px-5 md:max-[1101px]:py-3`;

const HeroSection = ({ heroProgress, navbar, backToTopMarkerRef }) => {
    const containerRef = useRef(null);
    const stageRef = useRef(null);
    const reduceMotion = useReducedMotion();
    const [size, setSize] = useState({ width: 0, height: 0 });
    const [showSplit, setShowSplit] = useState(false);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"],
    });

    useEffect(() => {
        if (!heroProgress) return;
        heroProgress.set(scrollYProgress.get());
        return scrollYProgress.on("change", (value) => heroProgress.set(value));
    }, [heroProgress, scrollYProgress]);

    useEffect(() => {
        const observer = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect;
            setSize({ width, height });
        });
        observer.observe(stageRef.current);
        return () => observer.disconnect();
    }, []);

    useMotionValueEvent(scrollYProgress, "change", (value) => {
        setShowSplit(value >= 0.4);
    });

    const compact = size.width < 768;
    const gutter = compact ? 16 : Math.max(32, (size.width - 1240) / 2);
    const imageWidth = compact ? Math.max(220, size.width - gutter * 2 - 20) : Math.min(560, (size.width - gutter * 2 - 56) / 2 - 40);
    const imageHeight = compact ? Math.min(220, size.height * 0.27) : Math.min(560, size.height - 200);
    const imageLeft = compact ? gutter + 14 : size.width - gutter - imageWidth - 24;
    const imageTop = compact ? Math.max(size.height - imageHeight - 28, size.height * 0.68) : 108;
    const progress = useTransform(scrollYProgress, [0, 0.8], reduceMotion ? [1, 1] : [0, 1]);
    const left = useTransform(progress, [0, 1], [0, imageLeft]);
    const top = useTransform(progress, [0, 1], [0, imageTop]);
    const width = useTransform(progress, [0, 1], [size.width, imageWidth]);
    const baseWidth = useTransform(width, (value) => value + (compact ? 20 : 40));
    const height = useTransform(progress, [0, 1], [size.height, imageHeight]);
    const borderRadius = useTransform(progress, [0, 1], ["0px 0px 0px 0px", compact ? "140px 140px 24px 24px" : "280px 280px 32px 32px"]);
    const overlayOpacity = useTransform(progress, [0, 0.65, 1], [1, 0.24, 0]);
    const introOpacity = useTransform(progress, [0, 0.4], [1, 0]);
    const introY = useTransform(progress, [0, 0.4], [0, -32]);
    const detailOpacity = useTransform(progress, [0.4, 0.85], [0, 1]);
    const detailY = useTransform(progress, [0.4, 1], [24, 0]);
    const hoursTop = useTransform(top, (value) => value + imageHeight - 28);
    const hoursLeft = useTransform(left, (value) => Math.max(16, value - 16));
    const splitActive = reduceMotion || showSplit;

    return (
        <section ref={containerRef}
            className={`relative text-[#14231b] ${reduceMotion ? "h-auto min-h-0" : "h-[185svh] min-h-340 md:h-[200svh] md:min-h-320"}`}
            aria-label="Perpustakaan digital DigiLib">
            <div ref={stageRef} className="sticky top-0 isolate h-svh min-h-170 overflow-hidden md:min-h-160">
                {navbar}
                <Motion.div className="absolute -translate-x-4 translate-y-14 overflow-hidden bg-[#2f583f]" aria-hidden="true"
                    style={{ left, top, width: baseWidth, height, borderRadius, opacity: detailOpacity }} />
                <Motion.div className="absolute z-1 overflow-hidden" style={{ left, top, width, height, borderRadius }}>
                    <img src={BackgroundImage} alt="Rak buku dan ruang baca perpustakaan" fetchPriority="high" className="block h-full w-full object-cover" />
                    <Motion.div className="absolute inset-0 bg-linear-to-b from-[#0c241a]/62 via-[#0c241a]/72 to-[#0c241a]/90" style={{ opacity: overlayOpacity }} />
                </Motion.div>

                <Motion.div className="absolute inset-0 z-2 flex flex-col text-center font-jakarta text-white [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-[5px] [&_a:focus-visible]:outline-[#f3d58b]" style={{ opacity: introOpacity, y: introY }}
                    aria-hidden={splitActive} inert={splitActive}>
                    <header className="mx-auto flex w-[calc(100%-48px)] max-w-294 items-center justify-between gap-4 py-6 md:w-[calc(100%-64px)] md:py-7">
                        <Link to="/" className="inline-flex items-center gap-2 text-sm font-extrabold tracking-[-0.01em] text-white no-underline md:gap-3 md:text-lg" aria-label="DigiLib — Beranda">
                            <img src={LogoPutih} alt="" className="h-8 w-auto md:h-10" />
                            <span>DigiLib</span>
                        </Link>
                    </header>
                    <div className="mx-auto flex w-full max-w-260 flex-1 flex-col items-center justify-center gap-6 px-6 pt-6 pb-14 md:gap-7 md:px-8 md:pb-18">
                        <span className="rounded-full border border-[#ffffff47] bg-[#ffffff24] px-4.5 py-2 text-[13px] font-bold tracking-[0.12em]">PERPUSTAKAAN DIGITAL</span>
                        <h1 className="m-0 max-w-200 font-display text-[clamp(44px,8.5vw,64px)] leading-none font-normal tracking-[-0.02em] text-balance [text-shadow:0_2px_24px_#00000059] md:text-[clamp(44px,min(7vw,10.8svh),92px)]">Pusat literasi, referensi pengetahuan, dan <em className="text-[#f3d58b]">sumber belajar terpadu</em></h1>
                        <p className="m-0 max-w-155 text-base leading-[1.7] font-medium text-pretty text-[#ffffffeb] [text-shadow:0_1px_12px_#0006] md:text-[19px]">Akses langsung ke seluruh katalog perpustakaan digital. Temukan buku referensi, literatur, hingga bacaan umum, dan kelola peminjaman serta pengembalian dengan pencatatan yang transparan dan terstruktur.</p>
                        <div className="mt-2 flex flex-wrap justify-center gap-3.5">
                            <Link to="/login-user" className={`${buttonClasses} border-transparent bg-[#f6f4ee] px-4.5 py-3 text-[#14382a] hover:bg-[#e3ede6] md:px-8.5 md:py-4 md:text-base md:max-[1101px]:px-5 md:max-[1101px]:py-3`}>
                                Masuk sebagai Anggota <ArrowRight size={18} aria-hidden="true" />
                            </Link>
                            <Link to="/login-admin" className={`${buttonClasses} border-[#ffffffb3] px-4.5 py-3 text-white hover:bg-[#ffffff24] md:px-7.5 md:py-4 md:text-base md:max-[1101px]:px-5 md:max-[1101px]:py-3`}>
                                Masuk Admin
                            </Link>
                        </div>
                    </div>
                </Motion.div>

                <Motion.div className="absolute top-22 right-4 left-4 z-2 flex w-auto flex-col items-start gap-3.5 font-jakarta sm:top-28 sm:right-6 sm:left-6 sm:gap-4.5 md:top-[calc(50%+42px)] md:right-auto md:left-[max(32px,calc((100%-1240px)/2))] md:w-[min(520px,43%)] md:-translate-y-1/2 md:gap-7 md:max-[1101px]:gap-5" style={{ opacity: detailOpacity, y: detailY }}
                    aria-hidden={!splitActive} inert={!splitActive}>
                    <span ref={backToTopMarkerRef} aria-hidden="true" className="pointer-events-none absolute top-1/4 left-0 size-px" />
                    <span className="rounded-full bg-[#e3ede6] px-3 py-1.5 text-[10px] font-bold tracking-[0.04em] text-[#1f5a3d] md:px-4 md:py-2 md:text-xs">PERPUSTAKAAN DIGITAL TERBUKA</span>
                    <h1 className="m-0 max-w-130 font-display text-[clamp(36px,9.2vw,58px)] leading-[0.98] font-normal tracking-[-0.02em] md:max-w-none md:text-[clamp(48px,6.2vw,84px)] md:max-[1101px]:text-[clamp(48px,6vw,68px)]">Pusat literasi dan sumber belajar <em className="text-[#2f583f]">untuk semua.</em></h1>
                    <p className="m-0 max-w-135 text-sm leading-[1.6] text-[#3d4b43] sm:text-[15px] md:mt-2 md:max-w-none md:text-lg md:leading-[1.65] md:max-[1101px]:text-base">Telusuri katalog buku referensi, literatur, dan bacaan umum, lalu kelola peminjaman dan pengembalian Anda dengan pencatatan yang transparan dan terstruktur.</p>
                    <div className="flex w-full flex-wrap gap-2.5 sm:w-auto sm:gap-3">
                        <Link to="/login-user" className={`${detailButtonClasses} flex-1 border-transparent bg-[#2f583f] text-white hover:bg-[#1f402c] sm:flex-none`}>Masuk Anggota <ArrowRight size={17} aria-hidden="true" /></Link>
                        <Link to="/login-admin" className={`${detailButtonClasses} flex-1 border-[#14231b] text-[#14231b] hover:bg-[#e3ede6] sm:flex-none`}>Admin</Link>
                    </div>
                </Motion.div>
                <Motion.div className="pointer-events-none absolute z-3 hidden items-center gap-3.5 rounded-[20px] bg-white px-4 py-3 font-jakarta text-[13px] leading-[1.4] shadow-[0_16px_40px_#14231b20] md:flex md:px-5 md:py-4" aria-hidden={!splitActive} style={{ left: hoursLeft, top: hoursTop, opacity: detailOpacity }}>
                    <span className="grid size-11 place-items-center rounded-xl bg-[#f3d58b]"><Clock size={22} aria-hidden="true" /></span>
                    <span><strong className="text-sm">Senin - Kamis</strong><br />07.00 - 15.00 WIB</span>
                </Motion.div>
            </div>
        </section>
    );
};

export default HeroSection;
