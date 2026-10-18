const statistics = [
    { value: "1.000+", label: "Koleksi buku" },
    { value: "8", label: "Jurusan terlayani" },
    { value: "500", label: "Anggota aktif" },
];

const StatsSection = () => {
    return (
        <section
            className="mx-auto w-[calc(100%-48px)] max-w-[1240px] pt-10 font-jakarta text-[#14231b] sm:pt-14 md:w-[calc(100%-64px)]"
            aria-label="Statistik perpustakaan"
        >
            <dl className="m-0 grid grid-cols-1 border-t-[1.5px] border-t-[#14231b] border-b border-b-[#d6d3c8] sm:grid-cols-3">
                {statistics.map(({ value, label }) => (
                    <div
                        className="flex flex-col gap-1 border-[#d6d3c8] px-2 py-6 sm:py-8 [&+div]:border-t sm:[&+div]:border-t-0 sm:[&+div]:border-l sm:[&+div]:pl-8"
                        key={label}
                    >
                        <dt className="text-[15px] font-semibold text-[#3d4b43]">{label}</dt>
                        <dd className="-order-1 m-0 font-display text-[56px] leading-none font-normal sm:text-[64px]">{value}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
};

export default StatsSection;
