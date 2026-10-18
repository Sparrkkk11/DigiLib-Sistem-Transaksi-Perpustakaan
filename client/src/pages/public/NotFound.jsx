import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const buttonClasses = "inline-flex min-h-13 items-center justify-center gap-2.5 rounded-full border-[1.5px] px-7 py-4 text-base font-bold no-underline transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d]";

const NotFound = () => {
    return (
        <section aria-labelledby="not-found-heading" className="mx-auto grid min-h-[calc(100svh-64px)] w-[calc(100%-48px)] max-w-294 items-center gap-10 pt-6 pb-16 font-jakarta text-[#14231b] md:min-h-[calc(100svh-88px)] md:w-[calc(100%-64px)] lg:grid-cols-2 lg:gap-14">
            <div className="flex flex-col gap-6">
                <span className="self-start rounded-full bg-[#f8ebc8] px-4 py-2 text-[13px] font-bold tracking-[0.04em] text-[#6b4700]">KESALAHAN 404</span>
                <h1 id="not-found-heading" className="m-0 font-display text-[clamp(48px,6vw,80px)] leading-[0.98] font-normal tracking-[-0.02em] text-balance">
                    Halaman ini <em className="block text-[#1f5a3d]">tidak ada di rak.</em>
                </h1>
                <p className="m-0 max-w-120 text-lg leading-[1.65] text-pretty text-[#3d4b43]">Alamat yang Anda buka mungkin salah ketik, sudah dipindahkan, atau memang belum pernah ada. Kembali ke beranda dan telusuri koleksi dari sana.</p>
                <div className="mt-2 flex flex-wrap gap-3">
                    <Link to="/" className={`${buttonClasses} border-transparent bg-[#1f5a3d] text-white hover:bg-[#163f2b] md:px-8`}>
                        <ArrowLeft size={18} aria-hidden="true" /> Kembali ke beranda
                    </Link>
                    <Link to="/login-user" className={`${buttonClasses} border-[#14231b] text-[#14231b] hover:bg-[#e3ede6]`}>
                        Masuk akun
                    </Link>
                </div>
            </div>

            <div role="img" aria-label="Rak buku dengan satu slot kosong bertuliskan 404" className="flex flex-col overflow-hidden rounded-4xl bg-[#14382a] px-6 pt-10 sm:px-10">
                <div aria-hidden="true" className="flex h-40 items-end gap-2 px-2 sm:h-50 sm:gap-2.5">
                    <span className="h-[82%] flex-1 rounded-t-sm bg-[#7fa98e]" />
                    <span className="h-[96%] flex-[1.2] rounded-t-sm bg-[#f3d58b]" />
                    <span className="h-[74%] flex-[0.8] rounded-t-sm bg-[#b8553a]" />
                    <span className="flex h-full flex-[1.4] items-center justify-center rounded-t-md border-2 border-b-0 border-dashed border-white/45 font-display text-4xl text-white sm:text-[44px]">404</span>
                    <span className="h-[88%] flex-1 rounded-t-sm bg-[#f6f4ee]" />
                    <span className="h-[70%] flex-[0.9] rounded-t-sm bg-[#2e4a5f]" />
                    <span className="h-[92%] flex-[1.1] rounded-t-sm bg-[#7fa98e]" />
                </div>
                <div aria-hidden="true" className="-mx-6 h-4.5 bg-[#0c241a] sm:-mx-10" />
                <div aria-hidden="true" className="h-10" />
            </div>
        </section>
    );
};

export default NotFound;
