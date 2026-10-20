import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useSocket } from '../../../context/SocketContext';
import useDocumentTitle from '../../../hooks/useDocumentTitle';
import useAdminCollection from '../../../hooks/useAdminCollection';
import { adminRequest } from '../../../services/adminService';
import { AdminButton, AdminPageHeader, AdminTable, ConfirmModal, TableMessage } from '../../../components/fragments/admin/AdminUI';
import { cellClass, pageClass, rowClass } from '../../../components/fragments/admin/adminStyles';

const Request = () => {
    useDocumentTitle('Request');
    const [searchParams, setSearchParams] = useSearchParams();
    const selectedTab = searchParams.get('tab');
    const activeTab = ['buku', 'password', 'register'].includes(selectedTab) ? selectedTab : 'buku';
    const books = useAdminCollection('/transactions/pending');
    const passwords = useAdminCollection('/users/requests/password');
    const registrations = useAdminCollection('/users/requests/register');
    const [busy, setBusy] = useState('');
    const [rejectedRegistration, setRejectedRegistration] = useState(null);
    const [error, setError] = useState('');
    const socket = useSocket();
    const refreshBooks = books.refresh;
    const refreshPasswords = passwords.refresh;
    const refreshRegistrations = registrations.refresh;

    useEffect(() => {
        if (!socket) return;
        const refresh = () => { refreshBooks(); refreshPasswords(); refreshRegistrations(); };
        socket.on('new_request', refresh);
        return () => socket.off('new_request', refresh);
    }, [socket, refreshBooks, refreshPasswords, refreshRegistrations]);

    const tabs = [
        { key: 'buku', label: 'Peminjaman dan pengembalian', resource: books },
        { key: 'password', label: 'Reset password', resource: passwords },
        { key: 'register', label: 'Pendaftaran akun', resource: registrations },
    ];
    const resource = tabs.find(tab => tab.key === activeTab).resource;
    const process = async (type, id, action) => {
        if (busy) return;
        setBusy(`${type}-${id}`); setError('');
        const endpoints = { buku: `/transactions/${id}/action`, password: `/users/${id}/reset-action`, register: `/users/${id}/register-action` };
        try {
            await adminRequest(endpoints[type], { method: 'PUT', body: JSON.stringify({ action }) });
            ({ buku: refreshBooks, password: refreshPasswords, register: refreshRegistrations })[type]();
            setRejectedRegistration(null); toast.success('Permintaan berhasil diproses');
        } catch (requestError) {
            if (type === 'register' && action === 'REJECT') setError(requestError.message);
            else toast.error(requestError.message);
        } finally { setBusy(''); }
    };

    return (
        <div className={pageClass}>
            <AdminPageHeader title="Pusat permintaan" description="Tinjau dan proses permintaan dari anggota perpustakaan." />
            <div role="tablist" aria-label="Jenis permintaan" className="flex flex-wrap gap-1 border-b border-[#e4e1d6]" onKeyDown={event => {
                const index = tabs.findIndex(tab => tab.key === activeTab);
                const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length : event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : null;
                if (next === null) return;
                event.preventDefault(); setSearchParams({ tab: tabs[next].key }); event.currentTarget.querySelectorAll('[role="tab"]')[next].focus();
            }}>
                {tabs.map(tab => <button type="button" key={tab.key} id={`request-tab-${tab.key}`} role="tab" aria-selected={activeTab === tab.key} aria-controls={`request-panel-${tab.key}`} tabIndex={activeTab === tab.key ? 0 : -1} onClick={() => setSearchParams({ tab: tab.key })} className={`-mb-px min-h-12 cursor-pointer border-b-3 px-5 text-left text-[15px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-[#1f5a3d] ${activeTab === tab.key ? 'border-[#1f5a3d] text-[#1f5a3d]' : 'border-transparent text-[#55645b] hover:text-[#1f5a3d]'}`}>{tab.label} ({tab.resource.data.length})</button>)}
            </div>
            <div id={`request-panel-${activeTab}`} role="tabpanel" aria-labelledby={`request-tab-${activeTab}`}>
                <AdminTable label={tabs.find(tab => tab.key === activeTab).label} headers={activeTab === 'buku' ? ['Peminjam', 'Buku', 'Jenis request', 'Aksi'] : ['NIS / Identifier', activeTab === 'password' ? 'Nama user' : 'Nama pendaftar', 'Email', 'Aksi']}>
                    {resource.loading || resource.error || resource.data.length === 0 ? <TableMessage columns={4} loading={resource.loading} error={resource.error} onRetry={resource.refresh} empty="Tidak ada permintaan yang menunggu diproses." /> : resource.data.map(item => (
                        <tr key={item.id} className={rowClass}>
                            {activeTab === 'buku' ? <><td className={`${cellClass} text-[15px] font-extrabold`}>{item.user?.name || 'Anggota dihapus'}</td><td className={`${cellClass} text-[#3d4b43]`}>{item.book?.title || 'Buku dihapus'}</td><td className={cellClass}><span className={`inline-block rounded-full px-3.5 py-1.5 text-xs font-extrabold whitespace-nowrap ${item.status === 'PENDING_BORROW' ? 'bg-[#f8ebc8] text-[#6b4700]' : 'bg-[#e8eef3] text-[#2e4a5f]'}`}>{item.status === 'PENDING_BORROW' ? 'Minta pinjam' : 'Minta kembali'}</span></td></> : <><td className={`${cellClass} font-mono ${activeTab === 'register' ? 'font-bold' : ''}`}>{item.identifier}</td><td className={`${cellClass} text-[15px] font-extrabold`}>{item.name}</td><td className={`${cellClass} text-[#3d4b43]`}>{item.email}</td></>}
                            <td className={`${cellClass} text-right whitespace-nowrap`}><div className="inline-flex gap-2">
                                {activeTab === 'buku' ? item.status === 'PENDING_BORROW' ? <><AdminButton compact disabled={Boolean(busy)} onClick={() => process('buku', item.id, 'APPROVE_BORROW')}>{busy === `buku-${item.id}` ? 'Memproses...' : 'Terima pinjam'}</AdminButton><AdminButton compact variant="reject" disabled={Boolean(busy)} onClick={() => process('buku', item.id, 'REJECT_BORROW')}>Tolak</AdminButton></> : <AdminButton compact variant="blue" disabled={Boolean(busy)} onClick={() => process('buku', item.id, 'APPROVE_RETURN')}>{busy === `buku-${item.id}` ? 'Memproses...' : 'Terima kembali'}</AdminButton> : <><AdminButton compact disabled={Boolean(busy)} onClick={() => process(activeTab, item.id, 'APPROVE')}>{busy === `${activeTab}-${item.id}` ? 'Memproses...' : activeTab === 'password' ? 'Izinkan' : 'Terima akun'}</AdminButton><AdminButton compact variant="reject" disabled={Boolean(busy)} onClick={() => { if (activeTab === 'register') { setError(''); setRejectedRegistration(item); } else process('password', item.id, 'REJECT'); }}>{activeTab === 'password' ? 'Tolak' : 'Tolak (hapus)'}</AdminButton></>}
                            </div></td>
                        </tr>
                    ))}
                </AdminTable>
            </div>
            {rejectedRegistration && <ConfirmModal name={`pendaftaran ${rejectedRegistration.name}`} busy={Boolean(busy)} error={error} onClose={() => { if (!busy) setRejectedRegistration(null); }} onConfirm={() => process('register', rejectedRegistration.id, 'REJECT')} />}
        </div>
    );
};

export default Request;
