import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Book, Users, BookOpen, Bell, Clock, LoaderCircle } from 'lucide-react';
import { useSocket } from '../../../context/SocketContext';
import useDocumentTitle from '../../../hooks/useDocumentTitle';
import useAdminCollection from '../../../hooks/useAdminCollection';
import { AdminButton, AdminPageHeader } from '../../../components/fragments/admin/AdminUI';
import { pageClass } from '../../../components/fragments/admin/adminStyles';

const statCards = [
    { key: 'totalBooks', title: 'Total koleksi', icon: Book },
    { key: 'totalMembers', title: 'Anggota aktif', icon: Users },
    { key: 'activeLoans', title: 'Buku dipinjam', icon: BookOpen },
    { key: 'totalPending', title: 'Antrean request', icon: Bell, featured: true },
];
const activityStyles = {
    BORROWED: { verb: 'meminjam', label: 'DIPINJAM', color: 'bg-[#e3ede6] text-[#1f5a3d]' },
    RETURNED: { verb: 'mengembalikan', label: 'DIKEMBALIKAN', color: 'bg-[#e8eef3] text-[#2e4a5f]' },
    PENDING_BORROW: { verb: 'mengajukan', label: 'PENGAJUAN', color: 'bg-[#f8ebc8] text-[#6b4700]' },
    PENDING_RETURN: { verb: 'mengajukan pengembalian', label: 'PENGAJUAN', color: 'bg-[#f8ebc8] text-[#6b4700]' },
    REJECTED: { verb: 'mendapat penolakan pengajuan', label: 'DITOLAK', color: 'bg-[#fbe3dc] text-[#8a1f11]' },
};
const formatDate = date => date ? new Date(date).toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-';

const AdminDashboard = () => {
    useDocumentTitle('Dashboard');
    const { data, loading, error, refresh } = useAdminCollection('/dashboard/stats');
    const socket = useSocket();
    const stats = data.stats || {};
    const activities = data.recentActivities || [];

    useEffect(() => {
        if (!socket) return;
        socket.on('new_request', refresh);
        return () => socket.off('new_request', refresh);
    }, [socket, refresh]);

    return (
        <div className={`${pageClass} lg:gap-9`}>
            <AdminPageHeader title="Ringkasan perpustakaan" description="Pantau koleksi, anggota, dan peminjaman dalam satu tampilan." />
            {error && (
                <div role="alert" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#f4cec3] bg-[#fbe9e7] px-5 py-4 text-sm text-[#8a1f11]">
                    <p>{error}</p><AdminButton variant="secondary" compact onClick={refresh}>Coba lagi</AdminButton>
                </div>
            )}
            <section aria-label="Statistik" aria-busy={loading} className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                {statCards.map(card => {
                    const Icon = card.icon;
                    return (
                        <div key={card.key} className={`flex min-w-0 flex-col gap-3.5 rounded-2xl border p-4 sm:gap-5 sm:rounded-3xl sm:p-6 ${card.featured ? 'border-[#14382a] bg-[#14382a] text-white' : 'border-[#e4e1d6] bg-white'}`}>
                            <span className={`inline-flex size-10 items-center justify-center rounded-xl sm:size-11 sm:rounded-[14px] ${card.featured ? 'bg-[#f3d58b] text-[#14231b]' : 'bg-[#e3ede6] text-[#1f5a3d]'}`}><Icon size={20} aria-hidden="true" /></span>
                            <div className="flex flex-col gap-0.5 sm:gap-1"><span className={`text-xs font-semibold sm:text-sm ${card.featured ? 'text-[#cfe0d5]' : 'text-[#3d4b43]'}`}>{card.title}</span><strong className="font-display text-4xl leading-none font-normal sm:text-5xl">{loading || stats[card.key] == null ? '—' : Number(stats[card.key]).toLocaleString('id-ID')}</strong></div>
                        </div>
                    );
                })}
            </section>
            <section aria-labelledby="activity-title" className="overflow-hidden rounded-3xl border border-[#e4e1d6] bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efece2] px-6 py-6 sm:px-7">
                    <h2 id="activity-title" className="m-0 text-xl font-extrabold">Aktivitas terbaru</h2>
                    <Link to="/admin/transaksi" className="rounded text-sm font-bold text-[#1f5a3d] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d]">Lihat semua transaksi</Link>
                </div>
                {loading ? (
                    <p role="status" className="flex items-center justify-center gap-2 px-7 py-12 text-sm text-[#55645b]"><LoaderCircle size={18} className="motion-safe:animate-spin" aria-hidden="true" />Memuat aktivitas...</p>
                ) : activities.length === 0 ? (
                    <p className="px-7 py-12 text-center text-sm text-[#55645b]">{error ? 'Aktivitas belum dapat dimuat.' : 'Belum ada aktivitas terbaru.'}</p>
                ) : (
                    <ul className="m-0 list-none divide-y divide-[#f3f0e6] p-0">
                        {activities.map(activity => {
                            const meta = activityStyles[activity.status] || { verb: 'mengajukan', label: activity.status || 'PENGAJUAN', color: 'bg-[#f8ebc8] text-[#6b4700]' };
                            return (
                                <li key={activity.id} className="flex flex-wrap items-center gap-4 px-6 py-4.5 sm:px-7">
                                    <span className={`inline-flex size-11 shrink-0 items-center justify-center rounded-full ${meta.color}`}><Clock size={20} aria-hidden="true" /></span>
                                    <div className="flex min-w-0 flex-1 basis-55 flex-col gap-1">
                                        <p className="m-0 text-[15px] leading-[1.5] wrap-anywhere"><strong className="font-extrabold">{activity.user?.name || 'Anggota dihapus'}</strong> {meta.verb} buku <em>"{activity.book?.title || 'Buku dihapus'}"</em></p>
                                        <time dateTime={activity.updatedAt || undefined} className="text-[13px] text-[#55645b]">{formatDate(activity.updatedAt)}</time>
                                    </div>
                                    <span className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold ${meta.color}`}>{meta.label}</span>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>
        </div>
    );
};

export default AdminDashboard;
