import { Link, useLocation } from "react-router-dom";
import { RotateCw } from "lucide-react";
import { retryFailedPage } from "../../services/serverError";

const buttonClasses = "inline-flex min-h-13 items-center justify-center gap-2.5 rounded-full border-[1.5px] px-7 py-4 text-base font-bold no-underline transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d]";

const ServerError = () => {
    const { state } = useLocation();

    return (
        <section aria-labelledby="server-error-heading" className="mx-auto grid min-h-[calc(100svh-64px)] w-[calc(100%-48px)] max-w-294 items-center gap-10 pt-6 pb-16 font-jakarta text-[#14231b] md:min-h-[calc(100svh-88px)] md:w-[calc(100%-64px)] lg:grid-cols-2 lg:gap-14">
            <div className="flex flex-col gap-6">
                <span className="self-start rounded-full bg-[#fbe3dc] px-4 py-2 text-[13px] font-bold tracking-[0.04em] text-[#8a1f11]">KESALAHAN 500</span>
                <h1 id="server-error-heading" className="m-0 font-display text-[clamp(48px,6vw,80px)] leading-[0.98] font-normal tracking-[-0.02em] text-balance">
                    Ada yang <em className="text-[#b8553a]">terjatuh di server kami.</em>
                </h1>
                <p className="m-0 max-w-120 text-lg leading-[1.65] text-pretty text-[#3d4b43]">Terjadi gangguan di sisi sistem, bukan karena kesalahan Anda. Data peminjaman Anda aman. Coba muat ulang halaman, atau kembali lagi beberapa saat lagi.</p>
                <div className="mt-2 flex flex-wrap gap-3">
                    <button type="button" onClick={() => retryFailedPage(state?.from)} className={`${buttonClasses} cursor-pointer border-transparent bg-[#1f5a3d] text-white hover:bg-[#163f2b] md:px-8`}>
                        <RotateCw size={18} aria-hidden="true" /> Muat ulang
                    </button>
                    <Link to="/" className={`${buttonClasses} border-[#14231b] text-[#14231b] hover:bg-[#e3ede6]`}>
                        Kembali ke beranda
                    </Link>
                </div>
                <p className="mt-2 mb-0 text-sm text-[#55645b]">
                    Masalah berlanjut? Hubungi petugas perpustakaan di{" "}
                    <a href="mailto:digilibsmekda@gmail.com" className="break-all hover:text-[#1f5a3d] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d]">digilibsmekda@gmail.com</a>.
                </p>
            </div>

            <div role="img" aria-label="Rak buku dengan beberapa buku roboh dan penanda 500" className="flex flex-col overflow-hidden rounded-4xl bg-[#14382a] px-6 pt-10 sm:px-10">
                <div aria-hidden="true" className="relative flex h-40 items-end gap-2 px-2 sm:h-50 sm:gap-2.5">
                    <span className="h-[82%] flex-1 rounded-t-sm bg-[#7fa98e]" />
                    <span className="h-[96%] flex-[1.2] rounded-t-sm bg-[#f3d58b]" />
                    <span className="h-full origin-bottom-left flex-[0.8] rotate-14 rounded-t-sm bg-[#b8553a]" />
                    <span className="ml-3 flex h-[24%] flex-[1.4] items-center justify-center self-end rounded-sm bg-[#f6f4ee] font-display text-[22px] text-[#14231b] sm:ml-6">500</span>
                    <span className="h-[58%] origin-bottom-right flex-1 -rotate-9 rounded-t-sm bg-[#2e4a5f]" />
                    <span className="h-[70%] flex-[0.9] rounded-t-sm bg-[#7fa98e]" />
                </div>
                <div aria-hidden="true" className="-mx-6 h-4.5 bg-[#0c241a] sm:-mx-10" />
                <div aria-hidden="true" className="h-10" />
            </div>
        </section>
    );
};

export default ServerError;
