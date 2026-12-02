const statistics = [
    { value: "1.000+", label: "Koleksi buku" },
    { value: "20+", label: "Kategori genre" },
    { value: "500+", label: "Anggota aktif" },
];

const StatsSection = () => {
    return (
        <section
            className="mx-auto w-[calc(100%-32px)] max-w-[1240px] pt-8 font-jakarta text-[#14231b] sm:w-[calc(100%-48px)] sm:pt-14 md:w-[calc(100%-64px)]"
            aria-label="Statistik perpustakaan"
        >
            <dl className="m-0 grid grid-cols-3 border-t-[1.5px] border-t-[#14231b] border-b border-b-[#d6d3c8]">
                {statistics.map(({ value, label }) => (
                    <div
                        className="flex flex-col gap-1 border-[#d6d3c8] px-2 py-5 text-center sm:px-4 sm:py-8 sm:text-left [&+div]:border-l sm:[&+div]:pl-8"
                        key={label}
                    >
                        <dt className="text-xs font-semibold text-[#3d4b43] sm:text-[15px]">{label}</dt>
                        <dd className="-order-1 m-0 font-display text-[34px] leading-none font-normal sm:text-[56px] md:text-[64px]">{value}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
};

export default StatsSection;
