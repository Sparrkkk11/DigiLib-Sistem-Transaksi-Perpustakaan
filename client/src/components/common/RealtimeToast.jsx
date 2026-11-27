import { toast } from 'react-hot-toast';
import { motion as Motion, useReducedMotion } from 'framer-motion';
import { Bell, Check, X } from 'lucide-react';

const RealtimeToast = ({ notification, audience = 'member', message, onOpen }) => {
    const isAdmin = audience === 'admin';
    const reducedMotion = useReducedMotion();
    const Icon = isAdmin ? Bell : Check;
    return (
        <Motion.div initial={reducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: notification.visible ? 1 : 0, y: reducedMotion || notification.visible ? 0 : 8 }} transition={{ duration: reducedMotion ? 0 : 0.2 }} role="status" aria-live="polite" className={`pointer-events-auto flex w-85 max-w-[calc(100vw-32px)] items-start gap-3.5 rounded-[20px] px-5 py-4.5 font-jakarta text-white shadow-[0_18px_40px_rgba(20,35,27,0.35)] ${isAdmin ? 'bg-[#14231b]' : 'bg-[#1f5a3d]'}`}>
            <span className={`mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full ${isAdmin ? 'bg-[#f3d58b] text-[#14231b]' : 'bg-white/16'}`}><Icon size={18} aria-hidden="true" /></span>
            <button type="button" onClick={() => { onOpen(); toast.dismiss(notification.id); }} className="min-w-0 flex-1 cursor-pointer rounded text-left focus-visible:outline-2 focus-visible:outline-white"><strong className="block text-[15px]">{isAdmin ? 'Notifikasi baru!' : 'Status transaksi berubah'}</strong><span className={`mt-1 block text-[13px] leading-[1.5] wrap-anywhere ${isAdmin ? 'text-[#c9d3cd]' : 'text-[#d6e8dc]'}`}>{message}</span></button>
            <button type="button" aria-label="Tutup notifikasi" onClick={() => toast.dismiss(notification.id)} className="-mt-2.5 -mr-3 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/80 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"><X size={18} aria-hidden="true" /></button>
        </Motion.div>
    );
};

export default RealtimeToast;
