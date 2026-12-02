import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Book, Heart } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useDocumentTitle from '../../../hooks/useDocumentTitle';
import useMemberResource from '../../../hooks/useMemberResource';
import { memberRequest } from '../../../services/memberService';
import { PanelButton } from '../../../components/common/PanelUI';
import { BackLink, BookCover, ResourceMessage } from '../../../components/fragments/member/MemberUI';
import BorrowModal from '../../../components/fragments/member/BorrowModal';
import { memberPageClass } from '../../../components/fragments/member/memberStyles';

const BookDetail = () => {
    useDocumentTitle('Detail Buku');
    const { id } = useParams();
    const resource = useMemberResource(`/books/${encodeURIComponent(id)}`);
    const favorite = useMemberResource(`/favorites/check/${encodeURIComponent(id)}`);
    const [favoriteChange, setFavoriteChange] = useState(null);
    const [favoriteBusy, setFavoriteBusy] = useState(false);
    const [borrowOpen, setBorrowOpen] = useState(false);
    const book = resource.data;
    const isFavorited = favoriteChange?.id === id ? favoriteChange.value : favorite.data?.isFavorited || false;
    const toggleFavorite = async () => {
        if (favoriteBusy || favorite.loading || favorite.error) return;
        setFavoriteBusy(true);
        try {
            const result = await memberRequest('/favorites/toggle', { method: 'POST', body: JSON.stringify({ bookId: id }) });
            setFavoriteChange({ id, value: result.isFavorited });
            toast.success(result.isFavorited ? 'Buku ditambahkan ke favorit' : 'Buku dihapus dari favorit');
        } catch (error) { toast.error(error.message); }
        finally { setFavoriteBusy(false); }
    };
    return (
        <div className={memberPageClass}>
            <BackLink />
            {resource.loading || resource.error || !book ? <ResourceMessage resource={resource} empty="Buku tidak ditemukan." /> : <>
                <article className="flex flex-col items-start gap-6 sm:gap-8 lg:flex-row xl:gap-12">
                    <div className="mx-auto w-full max-w-56 shrink-0 sm:max-w-72 lg:mx-0 lg:max-w-80"><BookCover book={book} large className="rounded-l-lg rounded-r-[20px] shadow-[0_24px_48px_rgba(20,35,27,0.22)]" /></div>
                    <div className="flex w-full min-w-0 flex-1 flex-col gap-5">
                        <span className={`inline-flex items-center gap-2 self-start rounded-full px-4 py-1.5 text-xs font-extrabold sm:text-[13px] ${book.stock > 0 ? 'bg-[#e3ede6] text-[#1f5a3d]' : 'bg-[#fbe3dc] text-[#8a1f11]'}`}><span aria-hidden="true" className="size-2 rounded-full bg-current" />{book.stock > 0 ? `Tersedia ${book.stock} buku` : 'Stok habis'}</span>
                        <div className="flex flex-col gap-2"><h1 className="font-display text-[36px] leading-[1.04] font-normal tracking-[-0.01em] wrap-anywhere sm:text-[52px]">{book.title}</h1><p className="text-[15px] text-[#3d4b43] sm:text-[17px]">Karya: <strong className="text-[#14231b]">{book.author}</strong></p></div>
                        <div className="flex flex-wrap gap-2">{book.genres?.map(genre => <Link key={genre.id} to={`/user/genre/${genre.id}`} className="inline-flex min-h-9 items-center rounded-full border-[1.5px] border-[#cfcbbd] px-4 text-[13px] font-bold text-[#1f5a3d] hover:bg-[#e3ede6] focus-visible:outline-2 focus-visible:outline-[#1f5a3d]">{genre.name}</Link>)}</div>
                        <section aria-labelledby="book-synopsis" className="flex flex-col gap-2 border-t border-[#e4e1d6] pt-5"><h2 id="book-synopsis" className="text-xs font-extrabold tracking-widest text-[#55645b]">SINOPSIS</h2><p className="max-w-[62ch] text-[15px] leading-[1.75] whitespace-pre-line text-[#3d4b43] sm:text-base">{book.synopsis || 'Tidak ada sinopsis.'}</p></section>
                        <div className="flex items-center gap-3 pt-2"><PanelButton onClick={() => setBorrowOpen(true)} disabled={book.stock < 1} className="min-h-13 flex-1 px-6 text-base shadow-[0_10px_24px_rgba(31,90,61,0.28)] disabled:cursor-not-allowed sm:min-h-14 sm:flex-none sm:px-8"><Book size={20} aria-hidden="true" />{book.stock > 0 ? 'Pinjam buku ini' : 'Sedang dipinjam'}</PanelButton><button type="button" onClick={toggleFavorite} disabled={favoriteBusy || favorite.loading || Boolean(favorite.error)} aria-label={isFavorited ? 'Hapus dari favorit' : 'Tambah ke favorit'} aria-pressed={isFavorited} className={`inline-flex size-13 shrink-0 cursor-pointer items-center justify-center rounded-full border-[1.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d] disabled:cursor-wait disabled:opacity-50 sm:size-14 ${isFavorited ? 'border-[#e4b9ab] bg-[#fbe9e2] text-[#b8553a]' : 'border-[#cfcbbd] text-[#55645b] hover:bg-[#fbe9e2] hover:text-[#b8553a]'}`}><Heart size={22} fill={isFavorited ? 'currentColor' : 'none'} aria-hidden="true" /></button></div>
                        {favorite.error && <p role="alert" className="text-sm text-[#8a1f11]">Status favorit belum dapat dimuat. <button type="button" onClick={favorite.refresh} className="cursor-pointer font-bold underline">Coba lagi</button></p>}
                    </div>
                </article>
                {borrowOpen && <BorrowModal key={id} book={book} onClose={() => setBorrowOpen(false)} />}
            </>}
        </div>
    );
};
export default BookDetail;
