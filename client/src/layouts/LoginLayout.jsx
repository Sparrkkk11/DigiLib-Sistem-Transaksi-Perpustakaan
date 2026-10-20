import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";

const LoginLayout = ({ children, imageSrc, type = "user", backTo = "/", backLabel = "Kembali ke beranda", imageQuote }) => {
    const isAdmin = type === "admin";

    return (
        <div className="grid min-h-svh bg-[#f6f4ee] font-jakarta text-[#14231b] lg:grid-cols-2">
            <main className={`flex min-w-0 flex-col px-6 py-4 sm:px-12 sm:py-5 ${isAdmin ? "lg:order-2" : "lg:order-1"}`}>
                <Link to={backTo} className={`inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#3d4b43] transition-colors hover:text-[#1f5a3d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d] ${isAdmin ? "self-end" : "self-start"}`}>
                    {!isAdmin && <ArrowLeft size={18} aria-hidden="true" />}
                    {backLabel}
                    {isAdmin && <ArrowRight size={18} aria-hidden="true" />}
                </Link>
                <div className="flex flex-1 items-center justify-center py-3">{children}</div>
            </main>

            <aside className={`relative hidden min-h-130 min-w-0 p-4 lg:block ${isAdmin ? "lg:order-1" : "lg:order-2"}`}>
                <div className="relative h-full min-h-130 overflow-hidden rounded-4xl bg-[#14382a]">
                    <img src={imageSrc} alt={isAdmin ? "Petugas perpustakaan di ruang administrasi" : "Pengunjung membaca buku bersama"} fetchPriority="high" className="absolute inset-0 size-full object-cover" />
                    <div className={`absolute inset-0 ${isAdmin ? "bg-linear-to-b from-[#14382a]/25 to-[#14382a]/92" : "bg-linear-to-b from-transparent from-35% to-[#14382a]/88"}`} />
                    <div className="absolute right-10 bottom-10 left-10 flex flex-col gap-3.5 text-white">
                        {isAdmin && <span className="self-start rounded-full bg-[#f3d58b] px-3.5 py-1.5 text-xs font-extrabold tracking-[0.08em] text-[#14231b]">PANEL ADMIN</span>}
                        <p className="m-0 font-display text-[40px] leading-[1.08] text-balance">
                            {imageQuote ?? (isAdmin ? "Kelola koleksi, anggota, dan peminjaman dalam satu tempat." : "Setiap halaman adalah langkah kecil menuju masa depan.")}
                        </p>
                        {!isAdmin && <span className="text-sm font-semibold text-white/85">Perpustakaan digital SMKN 2 Purwakarta</span>}
                    </div>
                </div>
            </aside>
        </div>
    );
};

export default LoginLayout;
