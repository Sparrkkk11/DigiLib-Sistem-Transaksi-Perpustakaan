import { Award, Globe, TrendingUp } from "lucide-react";
import LibraryShelf from "../../../assets/library-shelf.png";
import Literasi from "../../../assets/literasi-sekolah.jpg";

const benefits = [
    {
        title: "Penunjang prestasi",
        description: "Buku adalah kunci pemahaman mendalam. Membantu riset, tugas, dan pengembangan pengetahuan.",
        icon: Award,
        iconClasses: "bg-[#e3ede6] text-[#1f5a3d]",
    },
    {
        title: "Jendela dunia",
        description: "Membuka wawasan lebih luas, mengikuti perkembangan ilmu pengetahuan, teknologi, dan dunia luar.",
        icon: Globe,
        iconClasses: "bg-[#f8ebc8] text-[#7a5200]",
    },
    {
        title: "Bekal masa depan",
        description: "Literasi adalah keterampilan dasar di dunia kerja. Membaca melatih komunikasi dan analisis.",
        icon: TrendingUp,
        iconClasses: "bg-[#e3ede6] text-[#1f5a3d]",
    },
];

const headingClasses = "m-0 font-display text-[40px] leading-[1.05] font-normal tracking-[-0.01em] text-balance md:text-[52px]";
const descriptionClasses = "m-0 text-base leading-[1.7] text-pretty text-[#3d4b43] md:text-[17px]";
const eyebrowClasses = "text-[13px] font-bold tracking-[0.08em] text-[#1f5a3d]";

const FeatureSection = () => {
    return (
        <div className="mx-auto w-[calc(100%-48px)] max-w-310 pt-16 pb-20 font-jakarta text-[#14231b] md:w-[calc(100%-64px)] md:pt-28 md:pb-28">
            <section id="koleksi" aria-labelledby="koleksi-heading" className="grid scroll-mt-10 items-center gap-8 lg:grid-cols-2 lg:gap-18">
                <img src={LibraryShelf} alt="Pengunjung memilih buku di rak perpustakaan" loading="lazy" decoding="async" className="block aspect-4/3 w-full rounded-[28px] object-cover" />
                <div className="flex flex-col gap-5">
                    <span className={eyebrowClasses}>01 / KOLEKSI</span>
                    <h2 id="koleksi-heading" className={headingClasses}>Jantung referensi pengetahuan</h2>
                    <p className={descriptionClasses}>Pusat sumber belajar utama dengan beragam koleksi buku pengetahuan, literatur, dan referensi umum untuk mendukung pengembangan wawasan setiap pembaca.</p>
                </div>
            </section>

            <section aria-labelledby="budaya-baca-heading" className="mt-16 grid items-center gap-8 md:mt-24 lg:grid-cols-2 lg:gap-18">
                <img src={Literasi} alt="Pengunjung membaca buku di perpustakaan" loading="lazy" decoding="async" className="block aspect-4/3 w-full rounded-[28px] object-cover lg:order-2" />
                <div className="flex flex-col gap-5 lg:order-1">
                    <span className={eyebrowClasses}>02 / BUDAYA BACA</span>
                    <h2 id="budaya-baca-heading" className={headingClasses}>Inkubator literasi dan karakter</h2>
                    <p className={descriptionClasses}>Membangun ekosistem literasi yang nyaman dan inklusif, menumbuhkan minat baca serta membentuk pembaca yang kritis, kreatif, dan berwawasan global.</p>
                </div>
            </section>

            <section id="manfaat" aria-labelledby="manfaat-heading" className="mt-20 scroll-mt-10 md:mt-30">
                <h2 id="manfaat-heading" className={`${headingClasses} mb-10 max-w-160`}>Kenapa rajin ke perpustakaan?</h2>
                <div className="grid gap-5 md:grid-cols-3">
                    {benefits.map(({ title, description, icon, iconClasses }) => {
                        const Icon = icon;
                        return (
                            <article key={title} className="flex flex-col gap-4 rounded-3xl border border-[#e4e1d6] bg-white p-6 lg:p-8">
                                <span className={`inline-flex size-13 items-center justify-center rounded-2xl ${iconClasses}`}>
                                    <Icon size={26} strokeWidth={1.8} aria-hidden="true" />
                                </span>
                                <h3 className="m-0 text-xl font-extrabold">{title}</h3>
                                <p className="m-0 text-[15px] leading-[1.65] text-[#3d4b43]">{description}</p>
                            </article>
                        );
                    })}
                </div>
            </section>
        </div>
    );
};

export default FeatureSection;
