import { Link } from 'react-router-dom';
import { Book } from 'lucide-react';
import useDocumentTitle from '../../../hooks/useDocumentTitle';
import useMemberResource from '../../../hooks/useMemberResource';
import { MemberPageHeader, ResourceMessage } from '../../../components/fragments/member/MemberUI';
import { bookPalettes, memberPageClass } from '../../../components/fragments/member/memberStyles';

const Genre = () => {
    useDocumentTitle('Genre');
    const resource = useMemberResource('/genres');
    const genres = resource.data || [];
    return <div className={memberPageClass}><MemberPageHeader title="Eksplorasi genre" description="Temukan buku berdasarkan kategori favoritmu." />{resource.loading || resource.error || !genres.length ? <ResourceMessage resource={resource} empty="Belum ada kategori genre." /> : <div className="grid grid-cols-[repeat(auto-fill,minmax(min(220px,100%),1fr))] gap-5">{genres.map((genre, index) => <Link key={genre.id} to={`/user/genre/${genre.id}`} className={`group relative flex min-h-37.5 flex-col justify-end overflow-hidden rounded-3xl p-6 transition-transform motion-safe:hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d] ${bookPalettes[index % bookPalettes.length]}`}><Book size={110} strokeWidth={1.2} aria-hidden="true" className="absolute -top-3.5 -right-3.5 opacity-22" /><span className="relative font-display text-3xl leading-[1.05]">{genre.name}</span></Link>)}</div>}</div>;
};
export default Genre;
