import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ScanBarcode } from 'lucide-react';
import useDocumentTitle from '../../../hooks/useDocumentTitle';
import useMemberResource from '../../../hooks/useMemberResource';
import { useSocket } from '../../../context/SocketContext';
import { PanelButton, PanelTable, TableMessage } from '../../../components/common/PanelUI';
import { MemberPageHeader } from '../../../components/fragments/member/MemberUI';
import { memberPageClass } from '../../../components/fragments/member/memberStyles';
import ReturnModal from '../../../components/fragments/member/ReturnModal';

const statuses = {
    PENDING_BORROW: { label: 'Menunggu ACC Pinjam', color: 'bg-[#fbf1d3] text-[#6b4e00]' },
    BORROWED: { label: 'Buku Sedang Dipinjam', color: 'bg-[#e3ede6] text-[#1f5a3d]' },
    PENDING_RETURN: { label: 'Menunggu ACC Kembali', color: 'bg-[#e1eaf0] text-[#2e4a5f]' },
    RETURNED: { label: 'Selesai Dikembalikan', color: 'bg-[#eceae0] text-[#3d4b43]' },
    REJECTED: { label: 'Request Ditolak Admin', color: 'bg-[#fbe3dc] text-[#8a1f11]' },
};
const formatDate = value => value ? new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';

const UserTransaksi = () => {
    useDocumentTitle('Transaksi');
    const resource = useMemberResource('/my-transactions/me');
    const transactions = resource.data || [];
    const [selected, setSelected] = useState(null);
    const socket = useSocket();
    const refresh = resource.refresh;
    useEffect(() => {
        if (!socket) return;
        socket.on('transaction_update', refresh);
        return () => socket.off('transaction_update', refresh);
    }, [socket, refresh]);
    return <div className={memberPageClass}><MemberPageHeader title={<>Transaksi <em className="text-[#1f5a3d]">saya</em></>} description="Pantau status peminjaman dan tenggat pengembalian bukumu."><Link to="/user/dashboard/fast-transaction" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#1f5a3d] px-5 text-sm font-bold text-white transition-colors hover:bg-[#14382a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d]"><ScanBarcode size={18} aria-hidden="true" />Transaksi Cepat</Link></MemberPageHeader><PanelTable label="Daftar transaksi peminjaman" headers={['Info buku', 'Tanggal ACC pinjam', 'Tenggat kembali', 'Status', 'Aksi']}>
        {resource.loading || resource.error || !transactions.length ? <TableMessage columns={5} loading={resource.loading} error={resource.error} onRetry={refresh} empty="Belum ada transaksi." /> : transactions.map(transaction => <tr key={transaction.id} className="hover:bg-[#fbfaf6]"><td className="px-6 py-4.5"><p className="text-[15px] font-bold">{transaction.book?.title || 'Buku dihapus'}</p><p className="mt-0.5 text-[13px] text-[#55645b]">Kode: {transaction.book?.bookCode || '-'}</p></td><td className="px-4 py-4.5 whitespace-nowrap text-[#3d4b43]">{formatDate(transaction.borrowDate)}</td><td className="px-4 py-4.5 font-bold whitespace-nowrap text-[#8a1f11]">{formatDate(transaction.dueDate)}</td><td className="px-4 py-4.5"><span className={`inline-block rounded-full px-3.5 py-1.5 text-xs font-extrabold whitespace-nowrap ${statuses[transaction.status]?.color || 'bg-[#eceae0] text-[#3d4b43]'}`}>{statuses[transaction.status]?.label || transaction.status}</span></td><td className="px-6 py-4.5 text-right">{transaction.status === 'BORROWED' ? <PanelButton variant="blue" compact onClick={() => setSelected(transaction)}>Kembalikan</PanelButton> : <span aria-label="Tidak ada aksi" className="text-[#55645b]">-</span>}</td></tr>)}
    </PanelTable>{selected && <ReturnModal transaction={selected} onClose={() => setSelected(null)} onSuccess={refresh} />}</div>;
};
export default UserTransaksi;
