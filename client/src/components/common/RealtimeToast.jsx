import { toast } from 'react-hot-toast';
import { motion as Motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Bell, Check, X } from 'lucide-react';

const RealtimeToast = ({ notification, audience = 'member', message, onOpen }) => {
    const isAdmin = audience === 'admin';
    const reducedMotion = useReducedMotion();
    const Icon = isAdmin ? Bell : Check;

    return (
        <Motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14, scale: 0.96 }}
            animate={{
                opacity: notification.visible ? 1 : 0,
                y: reducedMotion ? 0 : notification.visible ? 0 : 10,
                scale: reducedMotion ? 1 : notification.visible ? 1 : 0.96,
            }}
            transition={{ duration: reducedMotion ? 0 : 0.22, ease: 'easeOut' }}
            role="status"
            aria-live="polite"
            className={`pointer-events-auto flex w-88 max-w-[calc(100vw-32px)] items-start gap-3.5 rounded-[22px] border border-white/12 px-4.5 py-4 font-jakarta text-white shadow-[0_20px_48px_rgba(12,36,26,0.34)] ${isAdmin ? 'bg-[#14382a]' : 'bg-[#1f5a3d]'}`}
        >
            <span className={`mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-2xl ${isAdmin ? 'bg-[#f3d58b] text-[#14231b]' : 'bg-white/15 text-[#f3d58b]'}`}>
                <Icon size={18} strokeWidth={2.2} aria-hidden="true" />
            </span>
            <button
                type="button"
                onClick={() => { onOpen(); toast.dismiss(notification.id); }}
                className="group min-w-0 flex-1 cursor-pointer rounded text-left focus-visible:outline-2 focus-visible:outline-white"
            >
                <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.08em] text-[#f3d58b] uppercase">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-[#f3d58b]" />
                    {isAdmin ? 'Permintaan baru' : 'Pembaruan transaksi'}
                </span>
                <span className="mt-1 block text-sm leading-[1.5] font-semibold wrap-anywhere text-white/95">
                    {message}
                </span>
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#cfe3d6] transition-colors group-hover:text-[#f3d58b]">
                    Lihat detail <ArrowRight size={13} aria-hidden="true" />
                </span>
            </button>
            <button
                type="button"
                aria-label="Tutup notifikasi"
                onClick={() => toast.dismiss(notification.id)}
                className="-mt-1.5 -mr-1.5 inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/12 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
            >
                <X size={16} aria-hidden="true" />
            </button>
        </Motion.div>
    );
};

export default RealtimeToast;
