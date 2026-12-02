import { Link } from "react-router-dom";

const socialLinkClasses = "inline-flex size-11 items-center justify-center rounded-full border-[1.5px] border-[#14231b] text-[#14231b] transition-colors duration-200 hover:border-[#1f5a3d] hover:bg-[#e3ede6] hover:text-[#1f5a3d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d]";
const contactLinkClasses = "w-fit break-all transition-colors duration-200 hover:text-[#1f5a3d] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d]";

const Footer = () => {
    return (
        <footer id="kontak" aria-label="Informasi perpustakaan" className="mx-auto w-[calc(100%-32px)] max-w-310 scroll-mt-10 pt-14 pb-10 font-jakarta text-[#14231b] sm:w-[calc(100%-48px)] md:w-[calc(100%-64px)] md:pt-24">
            <div className="grid gap-8 pb-10 sm:grid-cols-2 sm:gap-10 sm:pb-12 lg:grid-cols-4">
                <div className="flex flex-col gap-4">
                    <Link to="/" className="w-fit text-xl font-extrabold no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d]">
                        Digi<span className="text-[#1f5a3d]">Lib</span>
                    </Link>
                    <p className="m-0 text-sm leading-[1.7] text-[#3d4b43]">Sistem informasi perpustakaan digital terbuka untuk layanan sirkulasi dan pengelolaan katalog buku yang efisien dan transparan.</p>
                </div>

                <div className="flex flex-col gap-3 text-sm text-[#3d4b43]">
                    <h2 className="m-0 text-[15px] font-bold text-[#14231b]">Jam layanan</h2>
                    <ul className="m-0 space-y-3 p-0">
                        <li>Senin - Kamis: 07.00 - 15.00 WIB</li>
                        <li>Jumat: 07.00 - 11.30 WIB</li>
                        <li>Istirahat: 12.00 - 13.00 WIB</li>
                        <li>Sabtu - Minggu: Tutup</li>
                    </ul>
                </div>

                <div className="flex flex-col gap-3 text-sm text-[#3d4b43]">
                    <h2 className="m-0 text-[15px] font-bold text-[#14231b]">Kontak</h2>
                    <address className="flex flex-col gap-3 not-italic">
                        <span>Perpustakaan Digital DigiLib</span>
                        <a href="tel:081234567890" className={contactLinkClasses}>0812-3456-7890</a>
                        <a href="mailto:hello@digilib.org" className={contactLinkClasses}>hello@digilib.org</a>
                    </address>
                </div>

                <div className="flex flex-col gap-3">
                    <h2 className="m-0 text-[15px] font-bold">Media sosial</h2>
                    <div className="flex gap-3">
                        <a href="#" aria-label="Instagram" className={socialLinkClasses}>
                            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect width="20" height="20" x="2" y="2" rx="5" />
                                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                <path d="M17.5 6.5h.01" />
                            </svg>
                        </a>
                        <a href="#" aria-label="Facebook" className={socialLinkClasses}>
                            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                            </svg>
                        </a>
                    </div>
                </div>
            </div>

            <p className="m-0 border-t border-[#d6d3c8] pt-6 text-[13px] text-[#55645b]">
                &copy; 2026 DigiLib. Perpustakaan Digital Open Source.
            </p>
        </footer>
    );
};

export default Footer;
