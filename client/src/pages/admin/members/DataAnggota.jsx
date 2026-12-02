import { createElement, useState } from 'react';
import { CalendarDays, Mail, ShieldCheck, UserPlus } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useDocumentTitle from '../../../hooks/useDocumentTitle';
import useAdminCollection from '../../../hooks/useAdminCollection';
import { adminRequest } from '../../../services/adminService';
import { QrCodeImage } from '../../../components/common/CodeImages';
import { AdminButton, AdminField, AdminModal, AdminPageHeader, AdminTable, ConfirmModal, FormError, ModalClose, RowAction, TableMessage } from '../../../components/fragments/admin/AdminUI';
import { cellClass, inputClass, pageClass, rowClass } from '../../../components/fragments/admin/adminStyles';

const emptyForm = { name: '', email: '', password: '' };
const avatarColors = ['bg-[#e3ede6] text-[#1f5a3d]', 'bg-[#f8ebc8] text-[#6b4700]', 'bg-[#e8eef3] text-[#2e4a5f]', 'bg-[#fbe3dc] text-[#8a1f11]'];

const DataAnggota = () => {
    useDocumentTitle('Data Anggota');
    const { data: members, loading, error: loadError, refresh } = useAdminCollection('/users');
    const [modal, setModal] = useState(null);
    const [selected, setSelected] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const isEdit = modal === 'edit';
    const close = () => { if (!busy) { setModal(null); setError(''); } };
    const open = (mode, member) => { setSelected(member); setError(''); setModal(mode); };
    const openForm = member => {
        setForm(member ? { name: member.name, email: member.email, password: '' } : { ...emptyForm });
        open(member ? 'edit' : 'add', member || null);
    };
    const change = ({ target }) => setForm(current => ({ ...current, [target.name]: target.value }));
    const submit = async event => {
        event.preventDefault();
        if (busy) return;
        if (!isEdit && form.password.length < 8) { setError('Kata sandi awal minimal 8 karakter.'); return; }
        setBusy(true); setError('');
        try {
            await adminRequest(isEdit ? `/users/${selected.id}` : '/users', { method: isEdit ? 'PUT' : 'POST', body: JSON.stringify(form) });
            setModal(null); refresh(); toast.success(isEdit ? 'Data anggota berhasil diperbarui!' : 'Anggota baru berhasil ditambahkan!');
        } catch (requestError) { setError(requestError.message); }
        finally { setBusy(false); }
    };
    const remove = async () => {
        if (busy) return;
        setBusy(true); setError('');
        try { await adminRequest(`/users/${selected.id}`, { method: 'DELETE' }); setModal(null); refresh(); toast.success('Anggota berhasil dihapus!'); }
        catch (requestError) { setError(requestError.message); }
        finally { setBusy(false); }
    };
    const profileRows = selected ? [
        { label: 'Alamat email', value: selected.email || '-', icon: Mail },
        { label: 'Terdaftar sejak', value: selected.createdAt ? new Date(selected.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-', icon: CalendarDays },
        { label: 'Status keanggotaan', value: selected.isApproved ? 'Aktif tersertifikasi' : 'Belum disetujui', icon: ShieldCheck },
    ] : [];

    return (
        <div className={pageClass}>
            <AdminPageHeader title="Manajemen anggota" description="Daftar anggota terdaftar di DigiLib."><AdminButton onClick={() => openForm()}><UserPlus size={18} aria-hidden="true" />Tambah anggota</AdminButton></AdminPageHeader>
            <AdminTable label="Data anggota" headers={['Nama', 'Email', 'Status', 'Aksi']}>
                {loading || loadError || members.length === 0 ? <TableMessage columns={4} loading={loading} error={loadError} onRetry={refresh} empty="Belum ada anggota terdaftar." /> : members.map((member, index) => (
                    <tr key={member.id} className={rowClass}>
                        <td className={cellClass}><button type="button" onClick={() => open('detail', member)} className="flex cursor-pointer items-center gap-3 text-left text-[15px] font-extrabold hover:text-[#1f5a3d] focus-visible:outline-2 focus-visible:outline-[#1f5a3d]"><span className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${avatarColors[index % avatarColors.length]}`}>{member.name?.charAt(0).toUpperCase() || '?'}</span>{member.name}</button></td>
                        <td className={`${cellClass} text-[#3d4b43]`}>{member.email}</td>
                        <td className={cellClass}><span className={`inline-block rounded-full px-3 py-1 text-xs font-extrabold ${member.isApproved ? 'bg-[#e3ede6] text-[#1f5a3d]' : 'bg-[#f8ebc8] text-[#6b4700]'}`}>{member.isApproved ? 'Aktif' : 'Menunggu'}</span></td>
                        <td className={`${cellClass} text-right whitespace-nowrap`}><RowAction onClick={() => open('detail', member)}>Detail</RowAction><RowAction tone="blue" onClick={() => openForm(member)}>Edit</RowAction><RowAction tone="red" onClick={() => open('delete', member)}>Hapus</RowAction></td>
                    </tr>
                ))}
            </AdminTable>

            {(modal === 'add' || isEdit) && <AdminModal title={isEdit ? 'Edit data anggota' : 'Tambah anggota baru'} onClose={close} busy={busy} size="member">
                <form onSubmit={submit} className="flex flex-col gap-3.5">
                    <FormError message={error} />
                    <AdminField label="Nama" htmlFor="member-name"><input id="member-name" name="name" autoComplete="name" required disabled={busy} value={form.name} onChange={change} placeholder="Nama lengkap" className={inputClass} /></AdminField>
                    <AdminField label="Email" htmlFor="member-email"><input id="member-email" name="email" type="email" autoComplete="email" required disabled={busy} value={form.email} onChange={change} placeholder="nama@email.com" className={inputClass} /></AdminField>
                    {!isEdit && <AdminField label="Kata sandi awal" htmlFor="member-password"><input id="member-password" name="password" type="password" autoComplete="new-password" required disabled={busy} value={form.password} onChange={change} placeholder="Minimal 8 karakter" className={inputClass} /></AdminField>}
                    <div className="mt-2 flex justify-end gap-3"><AdminButton variant="secondary" onClick={close} disabled={busy}>Batal</AdminButton><AdminButton type="submit" disabled={busy}>{busy ? 'Menyimpan...' : 'Simpan'}</AdminButton></div>
                </form>
            </AdminModal>}

            {modal === 'detail' && selected && <AdminModal title={selected.name} onClose={close} size="profile" bare>
                <div className="relative h-28 bg-[#14382a]"><ModalClose onClick={close} className="absolute top-3 right-3 bg-white/15 text-white hover:bg-white/25" /></div>
                <div className="flex flex-col items-center px-6 pb-8 sm:px-9">
                    <span className="relative -mt-12 inline-flex size-24 shrink-0 items-center justify-center rounded-full border-5 border-white bg-[#e3ede6] font-display text-[44px] leading-none text-[#1f5a3d]">{selected.name?.charAt(0).toUpperCase() || '?'}</span>
                    <h3 className="mt-3 text-center font-display text-4xl leading-[1.05] font-normal wrap-anywhere">{selected.name}</h3>
                    <p className="mt-1 mb-5 text-sm font-bold text-[#1f5a3d]">{selected.email}</p>
                    <div className="flex w-full flex-col gap-2.5">
                        {profileRows.map(({ label, value, icon }) => <div key={label} className="flex items-center gap-3.5 rounded-2xl border border-[#e4e1d6] bg-[#fbfaf6] px-4 py-3"><span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e3ede6] text-[#1f5a3d]">{createElement(icon, { size: 20, "aria-hidden": true })}</span><div className="min-w-0"><p className="text-xs font-semibold text-[#55645b]">{label}</p><p className={`mt-0.5 text-sm font-bold wrap-anywhere ${label === 'Status keanggotaan' ? selected.isApproved ? 'text-[#1f5a3d]' : 'text-[#6b4700]' : ''}`}>{value}</p></div></div>)}
                        <QrCodeImage
                            value={selected.qrSecret}
                            label={`QR Code ${selected.name}`}
                            filename={`qr-${selected.name}`}
                        />
                    </div>
                    <AdminButton variant="secondary" onClick={close} className="mt-5 min-h-12 w-full">Tutup profil</AdminButton>
                </div>
            </AdminModal>}
            {modal === 'delete' && selected && <ConfirmModal name={selected.name} onClose={close} onConfirm={remove} busy={busy} error={error} />}
        </div>
    );
};

export default DataAnggota;
