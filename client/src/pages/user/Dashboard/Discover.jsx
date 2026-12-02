import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { AnimatePresence, motion as Motion, useReducedMotion } from 'framer-motion';
import useDocumentTitle from '../../../hooks/useDocumentTitle';
import useMemberResource from '../../../hooks/useMemberResource';
import { BookCard, BookCover, MemberPageHeader, ResourceMessage } from '../../../components/fragments/member/MemberUI';
import { bookGridClass, memberPageClass } from '../../../components/fragments/member/memberStyles';

const Discover = () => {
    useDocumentTitle('Discover');
    const resource = useMemberResource('/books');
    const books = resource.data || [];
    const [search, setSearch] = useState('');
    const [onlyAvailable, setOnlyAvailable] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 640);
    const reducedMotion = useReducedMotion();
    useEffect(() => {
        const mq = window.matchMedia('(max-width: 639px)');
        const onChange = (event) => setIsMobile(event.matches);
        mq.addEventListener('change', onChange);
        return () => mq.removeEventListener('change', onChange);
    }, []);
    const [name] = useState(() => {
        try { return JSON.parse(localStorage.getItem('user_data'))?.name?.trim().split(/\s+/)[0] || 'Anggota'; }
        catch { return 'Anggota'; }
    });
    const recommended = books.some(book => book.isRecommended) ? books.filter(book => book.isRecommended) : books.slice(0, 3);
    const currentIndex = recommended.length ? activeIndex % recommended.length : 0;
    const featured = recommended[currentIndex];
    const prevIndex = recommended.length > 1 ? (currentIndex + recommended.length - 1) % recommended.length : -1;
    const nextIndex = recommended.length > 2 ? (currentIndex + 1) % recommended.length : -1;
    const visibleSlides = recommended.length
        ? [
            ...(prevIndex !== -1 ? [{ book: recommended[prevIndex], slot: 'prev', index: prevIndex }] : []),
            { book: featured, slot: 'center', index: currentIndex },
            ...(nextIndex !== -1 ? [{ book: recommended[nextIndex], slot: 'next', index: nextIndex }] : []),
        ]
        : [];
    const spread = isMobile ? 84 : 124;
    const slotVariants = {
        prev: { x: -spread, y: 12, scale: 0.68, rotate: -6, opacity: 0.82, zIndex: 10 },
        center: { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1, zIndex: 20 },
        next: { x: spread, y: 12, scale: 0.68, rotate: 6, opacity: 0.82, zIndex: 10 },
    };
    const slideTransition = reducedMotion
        ? { duration: 0 }
        : { type: 'spring', stiffness: 240, damping: 26, mass: 0.9 };
    const popular = [...books].sort((a, b) => (b.favorites?.length || 0) - (a.favorites?.length || 0)).slice(0, 5);
    const query = search.trim().toLocaleLowerCase('id-ID');
    const filtered = books.filter(book => (!onlyAvailable || book.stock > 0) && [book.title, book.author, book.publisher].some(value => (value || '').toLocaleLowerCase('id-ID').includes(query)));
    useEffect(() => {
        if (recommended.length < 2 || reducedMotion || paused) return;
        const timer = setInterval(() => setActiveIndex(index => (index + 1) % recommended.length), 5000);
        return () => clearInterval(timer);
    }, [recommended.length, reducedMotion, paused]);

    return (
        <div className={`${memberPageClass} lg:gap-12`}>
            <MemberPageHeader title={`Halo, ${name}`} description="Mau baca buku apa hari ini?">
                <form role="search" onSubmit={event => event.preventDefault()} className="relative w-full max-w-110 flex-1 basis-80"><label htmlFor="discover-search" className="sr-only">Cari buku</label><Search size={20} aria-hidden="true" className="absolute top-4 left-4.5 text-[#55645b]" /><input id="discover-search" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Cari judul, penulis, atau penerbit" className="h-13 w-full rounded-full border-[1.5px] border-[#cfcbbd] bg-white pr-5 pl-12 text-[15px] outline-none focus:border-[#1f5a3d] focus:ring-2 focus:ring-[#1f5a3d]/15" /></form>
            </MemberPageHeader>
            {resource.loading || resource.error ? <ResourceMessage resource={resource} /> : <>
                {!query && featured && <section aria-label="Rekomendasi editor" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }} className="relative flex flex-col-reverse items-center justify-between gap-6 overflow-hidden rounded-3xl bg-[#14382a] p-5 text-white sm:rounded-4xl sm:p-8 lg:flex-row lg:gap-8 lg:p-10">
                    <div className="flex w-full min-w-0 flex-1 flex-col items-center gap-3.5 text-center lg:items-start lg:gap-4 lg:text-left">
                        <span className="rounded-full bg-[#f3d58b] px-3.5 py-1.5 text-[11px] font-extrabold tracking-[0.08em] text-[#14231b] sm:text-xs">REKOMENDASI EDITOR</span>
                        <div className="min-h-24 sm:min-h-32">
                            <AnimatePresence mode="wait" initial={false}>
                                <Motion.div
                                    key={featured.id}
                                    initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                                    transition={reducedMotion ? { duration: 0 } : { duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                                    className="flex flex-col gap-2 sm:gap-3"
                                >
                                    <h2 className="font-display text-[32px] leading-[1.06] font-normal text-balance sm:text-[42px]">{featured.title}</h2>
                                    <p className="text-sm text-[#cfe0d5] sm:text-[15px]">{featured.author}</p>
                                </Motion.div>
                            </AnimatePresence>
                        </div>
                        <Link to={`/user/book/${featured.id}`} className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#14382a] transition-colors hover:bg-[#f3d58b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:min-h-12 sm:px-7 sm:text-[15px]">Lihat detail<ArrowRight size={17} aria-hidden="true" /></Link>
                    </div>
                    <div className="flex w-full max-w-full flex-1 flex-col items-center gap-4 sm:gap-5">
                        <div className="relative flex h-44 w-full max-w-100 items-center justify-center sm:h-60">
                            <AnimatePresence initial={false} mode="popLayout">
                                {visibleSlides.map(({ book, slot, index }) => {
                                    const isCenter = slot === 'center';
                                    return (
                                        <Motion.div
                                            key={book.id}
                                            initial={reducedMotion ? false : {
                                                x: slot === 'next' ? spread + 55 : slot === 'prev' ? -(spread + 55) : 0,
                                                y: 22,
                                                scale: 0.52,
                                                rotate: slot === 'next' ? 10 : slot === 'prev' ? -10 : 0,
                                                opacity: 0,
                                            }}
                                            animate={slotVariants[slot]}
                                            exit={reducedMotion ? { opacity: 0 } : {
                                                x: slot === 'prev' ? -(spread + 55) : slot === 'next' ? spread + 55 : 0,
                                                y: 22,
                                                scale: 0.52,
                                                opacity: 0,
                                            }}
                                            transition={slideTransition}
                                            className="absolute w-28 sm:w-40"
                                            style={{ originY: 0.85 }}
                                        >
                                            {isCenter ? (
                                                <Link
                                                    to={`/user/book/${book.id}`}
                                                    aria-label={`Detail ${book.title}`}
                                                    className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3d58b]"
                                                >
                                                    <BookCover book={book} index={index} />
                                                </Link>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => setActiveIndex(index)}
                                                    aria-label={`Tampilkan rekomendasi ${book.title}`}
                                                    className="block w-full cursor-pointer rounded-2xl transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3d58b]"
                                                >
                                                    <BookCover book={book} index={index} showTitle={false} />
                                                </button>
                                            )}
                                        </Motion.div>
                                    );
                                })}
                            </AnimatePresence>
                        </div>
                        {recommended.length > 1 && <div role="group" aria-label="Pilih rekomendasi" className="flex flex-wrap justify-center gap-1">{recommended.map((book, index) => <button type="button" key={book.id} onClick={() => setActiveIndex(index)} aria-label={`Rekomendasi ${index + 1}: ${book.title}`} aria-pressed={index === currentIndex} className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-white"><span className={`h-2 rounded-full transition-all duration-300 ${index === currentIndex ? 'w-6 bg-[#f3d58b]' : 'w-2 bg-white/40 hover:bg-white/65'}`} /></button>)}</div>}
                    </div>
                </section>}
                {!query && popular.length > 0 && <section className="flex flex-col gap-6"><div className="flex items-baseline justify-between gap-4"><h2 className="text-[22px] font-extrabold">Buku terpopuler</h2><a href="#semua-koleksi" className="rounded text-sm font-bold text-[#1f5a3d] hover:underline focus-visible:outline-2 focus-visible:outline-[#1f5a3d]">Lihat semua</a></div><div className={bookGridClass}>{popular.map((book, index) => <BookCard key={book.id} book={book} index={index} badge="popular" />)}</div></section>}
                <section id="semua-koleksi" className="flex scroll-mt-6 flex-col gap-6 border-t border-[#e4e1d6] pt-10"><div className="flex flex-wrap items-center justify-between gap-4"><h2 className="text-[22px] font-extrabold">{query ? 'Hasil pencarian' : 'Semua koleksi buku'}</h2><div role="group" aria-label="Filter ketersediaan" className="flex gap-2">{[false, true].map(value => <button type="button" key={String(value)} aria-pressed={onlyAvailable === value} onClick={() => setOnlyAvailable(value)} className={`min-h-11 cursor-pointer rounded-full border-[1.5px] border-[#1f5a3d] px-5 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d] ${onlyAvailable === value ? 'bg-[#1f5a3d] text-white' : 'text-[#1f5a3d] hover:bg-[#e3ede6]'}`}>{value ? 'Tersedia' : 'Semua'}</button>)}</div></div>{filtered.length ? <div className={bookGridClass}>{filtered.map((book, index) => <BookCard key={book.id} book={book} index={index} />)}</div> : <ResourceMessage resource={resource} empty={query || onlyAvailable ? 'Tidak ada buku yang sesuai dengan pencarian atau filter ini.' : 'Belum ada buku dalam koleksi.'} />}</section>
            </>}
        </div>
    );
};

export default Discover;
