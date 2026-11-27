import { Link } from 'react-router-dom';
import { ArrowRight, Heart } from 'lucide-react';
import useDocumentTitle from '../../../hooks/useDocumentTitle';
import useMemberResource from '../../../hooks/useMemberResource';
import { BookCard, MemberPageHeader, ResourceMessage } from '../../../components/fragments/member/MemberUI';
import { bookGridClass, linkButtonClass, memberPageClass } from '../../../components/fragments/member/memberStyles';

const Favorit = () => {
    useDocumentTitle('Favorit');
    const resource = useMemberResource('/favorites/me');
    const favorites = resource.data || [];
    return <div className={memberPageClass}><MemberPageHeader title={<>Buku <em className="text-[#1f5a3d]">favorit</em></>} description="Koleksi buku yang kamu simpan untuk dibaca nanti." />{resource.loading || resource.error ? <ResourceMessage resource={resource} /> : favorites.length ? <div className={bookGridClass}>{favorites.map((book, index) => <BookCard key={book.id} book={book} index={index} badge="favorite" />)}</div> : <section aria-labelledby="empty-favorites" className="flex min-h-120 flex-col items-center justify-center gap-4 rounded-4xl border-2 border-dashed border-[#cfcbbd] bg-[#fbfaf6] px-6 py-12 text-center sm:px-8"><span className="inline-flex size-22 items-center justify-center rounded-full bg-[#e3ede6] text-[#1f5a3d]"><Heart size={40} strokeWidth={1.6} aria-hidden="true" /></span><h2 id="empty-favorites" className="mt-2 font-display text-[40px] leading-none font-normal">Belum ada favorit</h2><p className="max-w-105 text-base leading-[1.65] text-pretty text-[#3d4b43]">Ketuk ikon hati pada halaman buku untuk menyimpannya di sini, supaya mudah ditemukan lagi.</p><Link to="/user/dashboard/discover" className={`${linkButtonClass} mt-3`}>Cari buku sekarang<ArrowRight size={18} aria-hidden="true" /></Link></section>}</div>;
};
export default Favorit;
