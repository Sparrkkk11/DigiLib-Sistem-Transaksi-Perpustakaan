import { useParams } from 'react-router-dom';
import useDocumentTitle from '../../../hooks/useDocumentTitle';
import useMemberResource from '../../../hooks/useMemberResource';
import { BackLink, BookCard, MemberPageHeader, ResourceMessage } from '../../../components/fragments/member/MemberUI';
import { bookGridClass, memberPageClass } from '../../../components/fragments/member/memberStyles';

const GenreBooks = () => {
    useDocumentTitle('Genre Buku');
    const { id } = useParams();
    const resource = useMemberResource(`/genres/${encodeURIComponent(id)}/books`);
    const genre = resource.data;
    return <div className={memberPageClass}><BackLink to="/user/dashboard/genre" />{genre && <MemberPageHeader title={<>Kategori: <em className="text-[#1f5a3d]">{genre.name}</em></>} description={`Daftar buku dengan genre ${genre.name}.`} />}{resource.loading || resource.error || !genre?.books?.length ? <ResourceMessage resource={resource} empty="Belum ada buku untuk kategori ini." /> : <div className={bookGridClass}>{genre.books.map((book, index) => <BookCard key={book.id} book={book} index={index} />)}</div>}</div>;
};
export default GenreBooks;
