import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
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
    const reducedMotion = useReducedMotion();
    const [name] = useState(() => {
        try { return JSON.parse(localStorage.getItem('user_data'))?.name?.trim().split(/\s+/)[0] || 'Anggota'; }
        catch { return 'Anggota'; }
    });
    const recommended = books.some(book => book.isRecommended) ? books.filter(book => book.isRecommended) : books.slice(0, 3);
    const currentIndex = recommended.length ? activeIndex % recommended.length : 0;
    const featured = recommended[currentIndex];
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
                {!query && featured && <section aria-label="Rekomendasi editor" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }} className="relative flex flex-wrap items-center justify-between gap-8 overflow-hidden rounded-4xl bg-[#14382a] p-6 text-white sm:p-10">
                    <div className="flex min-w-0 flex-1 basis-60 flex-col gap-4"><span className="self-start rounded-full bg-[#f3d58b] px-3.5 py-1.5 text-xs font-extrabold tracking-[0.08em] text-[#14231b]">REKOMENDASI EDITOR</span><h2 className="font-display text-[38px] leading-[1.05] font-normal text-balance sm:text-[44px]">{featured.title}</h2><p className="text-[15px] text-[#cfe0d5]">{featured.author}</p><Link to={`/user/book/${featured.id}`} className="mt-2 inline-flex min-h-12 items-center gap-2 self-start rounded-full bg-white px-7 py-3.5 text-[15px] font-bold text-[#14382a] hover:bg-[#f3d58b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Lihat detail<ArrowRight size={18} aria-hidden="true" /></Link></div>
                    <div className="flex max-w-full flex-1 basis-80 flex-col items-center gap-6"><div className="flex w-full max-w-100 items-end justify-center gap-3 sm:gap-4">
                        {recommended.length > 1 && <Link to={`/user/book/${recommended[(currentIndex + recommended.length - 1) % recommended.length].id}`} aria-label={`Detail ${recommended[(currentIndex + recommended.length - 1) % recommended.length].title}`} className="w-22 min-w-0 translate-y-3 -rotate-4 sm:w-26"><BookCover book={recommended[(currentIndex + recommended.length - 1) % recommended.length]} index={3} showTitle={false} /></Link>}
                        <Link to={`/user/book/${featured.id}`} aria-label={`Detail ${featured.title}`} className="w-32 min-w-0 sm:w-40"><BookCover book={featured} index={1} /></Link>
                        {recommended.length > 2 && <Link to={`/user/book/${recommended[(currentIndex + 1) % recommended.length].id}`} aria-label={`Detail ${recommended[(currentIndex + 1) % recommended.length].title}`} className="w-22 min-w-0 translate-y-3 rotate-4 sm:w-26"><BookCover book={recommended[(currentIndex + 1) % recommended.length]} index={2} showTitle={false} /></Link>}
                    </div>{recommended.length > 1 && <div role="group" aria-label="Pilih rekomendasi" className="flex flex-wrap justify-center gap-1">{recommended.map((book, index) => <button type="button" key={book.id} onClick={() => setActiveIndex(index)} aria-label={`Rekomendasi ${index + 1}: ${book.title}`} aria-pressed={index === currentIndex} className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-white"><span className={`h-2 rounded-full ${index === currentIndex ? 'w-5 bg-[#f3d58b]' : 'w-2 bg-white/40'}`} /></button>)}</div>}</div>
                </section>}
                {!query && popular.length > 0 && <section className="flex flex-col gap-6"><div className="flex items-baseline justify-between gap-4"><h2 className="text-[22px] font-extrabold">Buku terpopuler</h2><a href="#semua-koleksi" className="rounded text-sm font-bold text-[#1f5a3d] hover:underline focus-visible:outline-2 focus-visible:outline-[#1f5a3d]">Lihat semua</a></div><div className={bookGridClass}>{popular.map((book, index) => <BookCard key={book.id} book={book} index={index} badge="popular" />)}</div></section>}
                <section id="semua-koleksi" className="flex scroll-mt-6 flex-col gap-6 border-t border-[#e4e1d6] pt-10"><div className="flex flex-wrap items-center justify-between gap-4"><h2 className="text-[22px] font-extrabold">{query ? 'Hasil pencarian' : 'Semua koleksi buku'}</h2><div role="group" aria-label="Filter ketersediaan" className="flex gap-2">{[false, true].map(value => <button type="button" key={String(value)} aria-pressed={onlyAvailable === value} onClick={() => setOnlyAvailable(value)} className={`min-h-11 cursor-pointer rounded-full border-[1.5px] border-[#1f5a3d] px-5 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d] ${onlyAvailable === value ? 'bg-[#1f5a3d] text-white' : 'text-[#1f5a3d] hover:bg-[#e3ede6]'}`}>{value ? 'Tersedia' : 'Semua'}</button>)}</div></div>{filtered.length ? <div className={bookGridClass}>{filtered.map((book, index) => <BookCard key={book.id} book={book} index={index} />)}</div> : <ResourceMessage resource={resource} empty={query || onlyAvailable ? 'Tidak ada buku yang sesuai dengan pencarian atau filter ini.' : 'Belum ada buku dalam koleksi.'} />}</section>
            </>}
        </div>
    );
};

export default Discover;
