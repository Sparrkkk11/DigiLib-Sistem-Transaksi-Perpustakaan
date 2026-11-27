import { useState } from 'react';
import { Book, TriangleAlert } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { PanelButton, PanelModal, FormError } from '../../common/PanelUI';
import { memberRequest } from '../../../services/memberService';

const ReturnModal = ({ transaction, onClose, onSuccess }) => {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const submit = async () => {
        if (busy) return;
        setBusy(true); setError('');
        try {
            await memberRequest(`/my-transactions/${transaction.id}/return`, { method: 'PUT' });
            toast.success('Request pengembalian terkirim! Silakan serahkan buku fisik ke admin.');
            onSuccess(); onClose();
        } catch (requestError) { setError(requestError.message); }
        finally { setBusy(false); }
    };
    return <PanelModal title="Pengembalian buku" size="return" bare alert busy={busy} onClose={onClose}><div className="flex flex-col items-center gap-4 px-6 pt-10 pb-8 text-center sm:px-8"><span className="inline-flex size-20 items-center justify-center rounded-full bg-[#e1eaf0] text-[#2e4a5f]"><Book size={36} strokeWidth={1.8} aria-hidden="true" /></span><h3 className="mt-2 font-display text-4xl leading-none font-normal">Pengembalian buku</h3><p className="text-[15px] leading-[1.65] text-pretty text-[#3d4b43]">Kamu akan mengajukan pengembalian untuk <strong className="text-[#14231b]">{transaction.book?.title || 'buku ini'}</strong>.</p><div className="flex w-full items-start gap-3 rounded-2xl bg-[#fbf1d3] px-4 py-3.5 text-left text-sm leading-[1.55] text-[#6b4e00]"><TriangleAlert size={20} className="mt-0.5 shrink-0" aria-hidden="true" /><p>Pastikan kamu sudah siap membawa buku fisik ke perpustakaan. Admin tidak akan melakukan ACC sebelum menerima buku fisik.</p></div><FormError message={error} /><div className="mt-2 flex w-full gap-3"><PanelButton variant="secondary" className="min-h-13 flex-1" disabled={busy} onClick={onClose} autoFocus>Nanti saja</PanelButton><PanelButton variant="blue" className="min-h-13 flex-1" disabled={busy} onClick={submit}>{busy ? 'Memproses...' : 'Ya, lanjutkan'}</PanelButton></div></div></PanelModal>;
};
export default ReturnModal;
