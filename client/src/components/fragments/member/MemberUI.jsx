import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Heart, LoaderCircle } from 'lucide-react';
import { PanelButton } from '../../common/PanelUI';
import { bookPalettes } from './memberStyles';

export const MemberPageHeader = ({ title, description, children }) => <header className="flex flex-wrap items-end justify-between gap-4 sm:gap-6"><div className="flex min-w-0 flex-col gap-1.5 sm:gap-2"><h1 className="m-0 font-display text-[32px] leading-none font-normal tracking-[-0.01em] sm:text-5xl">{title}</h1><p className="m-0 text-sm text-[#3d4b43] sm:text-base">{description}</p></div>{children}</header>;

export const ResourceMessage = ({ resource, empty }) => (
    <div className="flex flex-col items-center gap-4 rounded-3xl border border-[#e4e1d6] bg-[#fbfaf6] px-6 py-12 text-center text-sm text-[#55645b]">
        {resource.loading ? <p role="status" className="inline-flex items-center gap-2"><LoaderCircle size={18} className="motion-safe:animate-spin" aria-hidden="true" />Memuat data...</p> : resource.error ? <><p role="alert">{resource.error}</p><PanelButton variant="secondary" compact onClick={resource.refresh}>Coba lagi</PanelButton></> : <p>{empty || 'Belum ada buku dalam koleksi ini.'}</p>}
    </div>
);

export const BackLink = ({ to = '/user/dashboard/discover', children = 'Kembali' }) => <Link to={to} className="inline-flex min-h-11 items-center gap-2 self-start rounded text-sm font-bold text-[#3d4b43] hover:text-[#1f5a3d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d]"><ArrowLeft size={18} aria-hidden="true" />{children}</Link>;

export const BookCover = ({ book, index = 0, className = '', large = false, showTitle = true, children }) => {
    const [failedSrc, setFailedSrc] = useState(null);
    const src = book.coverImage ? /^https?:\/\//i.test(book.coverImage) ? book.coverImage : `http://localhost:5000/uploads/covers/${book.coverImage}` : null;
    const color = bookPalettes[index % bookPalettes.length];
    return (
        <div className={`relative flex aspect-3/4 w-full flex-col justify-end overflow-hidden rounded-l-md rounded-r-[14px] shadow-[0_10px_24px_rgba(20,35,27,0.14)] ${color} ${className}`}>
            {src && failedSrc !== src ? <img src={src} alt={`Cover ${book.title}`} loading={large ? 'eager' : 'lazy'} onError={() => setFailedSrc(src)} className="absolute inset-0 size-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105" /> : <><span className={`absolute inset-y-0 left-0 bg-black/18 ${large ? 'w-3.5' : 'w-2'}`} aria-hidden="true" />{showTitle && <div className={large ? 'p-7 pl-9' : 'p-4 pl-5'}><span className={`block font-display leading-[1.05] wrap-anywhere ${large ? 'text-[40px]' : 'text-[22px]'}`}>{book.title}</span>{large && <span className="mt-3 block text-sm font-semibold opacity-85">{book.author}</span>}</div>}</>}
            {children}
        </div>
    );
};

export const BookCard = ({ book, index, badge = 'stock' }) => (
    <Link to={`/user/book/${book.id}`} className="group flex min-w-0 flex-col gap-3 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d]">
        <BookCover book={book} index={index}>
            {badge === 'stock' && <span className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${book.stock > 0 ? 'bg-white text-[#1f5a3d]' : 'bg-[#8a1f11] text-white'}`}>{book.stock > 0 ? 'Tersedia' : 'Habis'}</span>}
            {badge === 'popular' && <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-extrabold text-[#14231b]"><Heart size={12} fill="#b8553a" stroke="#b8553a" aria-hidden="true" /><span aria-label={`${book.favorites?.length || 0} favorit`}>{book.favorites?.length || 0}</span></span>}
            {badge === 'favorite' && <span aria-label="Favorit" className="absolute top-2.5 right-2.5 inline-flex size-8.5 items-center justify-center rounded-full bg-white text-[#b8553a] shadow-md"><Heart size={17} fill="currentColor" aria-hidden="true" /></span>}
        </BookCover>
        <div className="flex min-w-0 flex-col gap-0.5"><strong className="line-clamp-2 text-[15px] leading-5 group-hover:text-[#1f5a3d]">{book.title}</strong><span className="truncate text-[13px] text-[#55645b]">{book.author}</span></div>
    </Link>
);
