import { useState } from 'react';
import useDocumentTitle from '../../../hooks/useDocumentTitle';
import useAdminCollection from '../../../hooks/useAdminCollection';
import { AdminPageHeader, AdminTable, TableMessage } from '../../../components/fragments/admin/AdminUI';
import { cellClass, pageClass, rowClass } from '../../../components/fragments/admin/adminStyles';

const statuses = {
    PENDING_BORROW: { label: 'Menunggu pinjam', className: 'bg-[#f8ebc8] text-[#6b4700]' },
    BORROWED: { label: 'Sedang dipinjam', className: 'bg-[#e8eef3] text-[#2e4a5f]' },
    PENDING_RETURN: { label: 'Menunggu kembali', className: 'bg-[#fce5cf] text-[#8a4300]' },
    RETURNED: { label: 'Selesai / kembali', className: 'bg-[#e3ede6] text-[#1f5a3d]' },
    REJECTED: { label: 'Ditolak', className: 'bg-[#fbe3dc] text-[#8a1f11]' },
};
const filters = [['ALL', 'Semua'], ['PENDING_BORROW', 'Menunggu pinjam'], ['BORROWED', 'Dipinjam'], ['PENDING_RETURN', 'Menunggu kembali'], ['RETURNED', 'Selesai'], ['REJECTED', 'Ditolak']];
const formatDate = value => value ? new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';

const DataTransaksi = () => {
    useDocumentTitle('Data Transaksi');
    const { data: transactions, loading, error, refresh } = useAdminCollection('/transactions');
    const [filter, setFilter] = useState('ALL');
    const visible = filter === 'ALL' ? transactions : transactions.filter(transaction => transaction.status === filter);
    return (
        <div className={pageClass}>
            <AdminPageHeader title="Riwayat transaksi" description="Daftar seluruh aktivitas peminjaman dan pengembalian perpustakaan." />
            <div role="group" aria-label="Filter status transaksi" className="flex flex-wrap gap-2.5">{filters.map(([key, label]) => <button type="button" key={key} aria-pressed={filter === key} onClick={() => setFilter(key)} className={`min-h-11 cursor-pointer rounded-full border-[1.5px] border-[#1f5a3d] px-5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d] ${filter === key ? 'bg-[#1f5a3d] text-white' : 'text-[#1f5a3d] hover:bg-[#e3ede6]'}`}>{label}</button>)}</div>
            <AdminTable label="Riwayat transaksi" headers={['Peminjam', 'Buku', 'Tgl pinjam', 'Tgl kembali', 'Status']}>
                {loading || error || visible.length === 0 ? <TableMessage columns={5} loading={loading} error={error} onRetry={refresh} empty={filter === 'ALL' ? 'Belum ada transaksi.' : 'Tidak ada transaksi untuk status ini.'} /> : visible.map(transaction => (
                    <tr key={transaction.id} className={rowClass}><td className={`${cellClass} text-[15px] font-extrabold`}>{transaction.user?.name || 'Anggota dihapus'}</td><td className={`${cellClass} text-[#3d4b43]`}>{transaction.book?.title || <em className="text-[#55645b]">Buku dihapus</em>}</td><td className={`${cellClass} whitespace-nowrap text-[#55645b]`}>{formatDate(transaction.borrowDate)}</td><td className={`${cellClass} whitespace-nowrap text-[#55645b]`}>{formatDate(transaction.returnDate)}</td><td className={cellClass}><span className={`inline-block rounded-full px-3.5 py-1.5 text-xs font-extrabold whitespace-nowrap ${statuses[transaction.status]?.className || 'bg-[#e9e6db] text-[#55645b]'}`}>{statuses[transaction.status]?.label || transaction.status}</span></td></tr>
                ))}
            </AdminTable>
        </div>
    );
};

export default DataTransaksi;
