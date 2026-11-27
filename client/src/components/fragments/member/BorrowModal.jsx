import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CircleAlert } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { PanelButton, PanelModal, FormError } from '../../common/PanelUI';
import { memberRequest } from '../../../services/memberService';
import { getBorrowPlan } from '../../../utils/borrowPlan';

const BorrowModal = ({ book, onClose }) => {
    const navigate = useNavigate();
    const [days, setDays] = useState('7');
    const [start] = useState(() => new Date());
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const plan = getBorrowPlan(days, start);
    const submit = async event => {
        event.preventDefault();
        if (busy || !plan.valid || book.stock < 1) return;
        setBusy(true); setError('');
        try {
            await memberRequest('/my-transactions/borrow', { method: 'POST', body: JSON.stringify({ bookId: book.id, days: Number(days) }) });
            toast.success('Request peminjaman berhasil dikirim!');
            navigate('/user/dashboard/transaksi');
        } catch (requestError) { setError(requestError.message); }
        finally { setBusy(false); }
    };
    return (
        <PanelModal title="Pengajuan peminjaman" size="member" bare busy={busy} onClose={onClose}>
            <div className="flex flex-col gap-1 bg-[#1f5a3d] px-6 py-7 text-white sm:px-9"><h3 className="font-display text-[34px] leading-none font-normal">Pengajuan peminjaman</h3><p className="text-sm text-[#cfe3d6]">Konfirmasi detail buku pilihanmu</p></div>
            <form onSubmit={submit} className="flex flex-col gap-5 px-6 pt-7 pb-8 sm:px-9">
                <FormError message={error} />
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-[18px] bg-[#f6f4ee] px-4.5 py-4 text-sm"><dt className="font-semibold text-[#55645b]">Judul buku</dt><dd className="min-w-0 text-right font-bold wrap-anywhere">{book.title}</dd><dt className="font-semibold text-[#55645b]">Kode buku</dt><dd className="text-right font-bold">{book.bookCode}</dd><dt className="font-semibold text-[#55645b]">Stok tersedia</dt><dd className="text-right font-bold text-[#1f5a3d]">{book.stock} buku</dd></dl>
                <div className="flex flex-col gap-1.5"><label htmlFor="borrow-days" className="text-[13px] font-bold">Durasi peminjaman (hari)</label><input id="borrow-days" type="number" min="1" max="14" step="1" required disabled={busy} value={days} onChange={event => { setDays(event.target.value); setError(''); }} aria-invalid={plan.isWeekend || (days !== '' && !plan.date)} aria-describedby={plan.isWeekend ? 'borrow-weekend' : 'borrow-duration-help'} className={`h-13 w-full rounded-xl border-[1.5px] bg-white px-4 text-base font-bold outline-none focus:ring-2 focus:ring-[#1f5a3d]/15 ${plan.isWeekend ? 'border-[#8a1f11]' : 'border-[#cfcbbd] focus:border-[#1f5a3d]'}`} /><p id="borrow-duration-help" className="text-xs text-[#55645b]">Minimal 1 hari, maksimal 14 hari.</p></div>
                <div aria-live="polite" className={`flex items-center justify-between gap-4 rounded-[18px] px-5 py-4.5 ${plan.isWeekend ? 'bg-[#fbe3dc] text-[#8a1f11]' : 'bg-[#e3ede6] text-[#14231b]'}`}><div className="flex flex-col gap-0.5"><p className={`text-xs font-extrabold tracking-[0.08em] ${plan.isWeekend ? '' : 'text-[#1f5a3d]'}`}>RENCANA DIKEMBALIKAN PADA</p><p className="text-[13px]">{plan.date ? plan.date.toLocaleDateString('id-ID', { weekday: 'long' }) : 'Pilih durasi yang valid'}</p></div><div className="shrink-0 text-right leading-tight"><strong className="font-display text-[34px] font-normal">{plan.date?.getDate() || '—'}</strong><p className="text-[13px] font-bold">{plan.date?.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</p></div></div>
                {plan.isWeekend && <div id="borrow-weekend" role="alert" className="flex items-start gap-3 rounded-[14px] border-[1.5px] border-[#8a1f11] px-4 py-3.5 text-sm leading-[1.55] text-[#8a1f11]"><CircleAlert size={20} className="mt-0.5 shrink-0" aria-hidden="true" /><p><strong>Sistem menolak:</strong> tanggal pengembalian tidak boleh jatuh pada hari Sabtu atau Minggu. Silakan tambah atau kurangi durasi peminjaman.</p></div>}
                <div className="mt-1 flex gap-3"><PanelButton variant="secondary" className="min-h-13 flex-1" disabled={busy} onClick={onClose}>Batal</PanelButton><PanelButton type="submit" className={`min-h-13 flex-1 ${!plan.valid ? 'disabled:cursor-not-allowed disabled:bg-[#d9d6ca] disabled:text-[#7a857e] disabled:opacity-100' : ''}`} disabled={busy || !plan.valid || book.stock < 1}>{busy ? 'Memproses...' : 'Kirim request'}</PanelButton></div>
            </form>
        </PanelModal>
    );
};

export default BorrowModal;
