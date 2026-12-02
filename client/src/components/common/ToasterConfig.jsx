import { Toaster, toast, resolveValue } from 'react-hot-toast';
import { motion as Motion, useReducedMotion } from 'framer-motion';
import { Check, CircleAlert, Info, LoaderCircle, X } from 'lucide-react';

const toastVariants = {
    success: {
        container: 'border-[#cfe2d6] bg-[#fbfaf6] text-[#14231b]',
        badge: 'bg-[#e3ede6] text-[#1f5a3d]',
        close: 'text-[#55645b] hover:bg-[#e3ede6] hover:text-[#1f5a3d]',
        Icon: Check,
    },
    error: {
        container: 'border-[#f1ccc4] bg-[#fffaf8] text-[#14231b]',
        badge: 'bg-[#fbe3dc] text-[#8a1f11]',
        close: 'text-[#7a5047] hover:bg-[#fbe3dc] hover:text-[#8a1f11]',
        Icon: CircleAlert,
    },
    loading: {
        container: 'border-[#e4e1d6] bg-[#fbfaf6] text-[#14231b]',
        badge: 'bg-[#fbf1d3] text-[#6b4e00]',
        close: 'text-[#55645b] hover:bg-[#ece9df] hover:text-[#14231b]',
        Icon: LoaderCircle,
    },
    blank: {
        container: 'border-[#e4e1d6] bg-[#fbfaf6] text-[#14231b]',
        badge: 'bg-[#e3ede6] text-[#1f5a3d]',
        close: 'text-[#55645b] hover:bg-[#e3ede6] hover:text-[#1f5a3d]',
        Icon: Info,
    },
};

const DigiLibToast = ({ t }) => {
    const reducedMotion = useReducedMotion();
    const variant = toastVariants[t.type] || toastVariants.blank;
    const Icon = variant.Icon;
    const isLoading = t.type === 'loading';

    return (
        <Motion.div
            initial={reducedMotion ? false : { opacity: 0, y: -12, scale: 0.96 }}
            animate={{
                opacity: t.visible ? 1 : 0,
                y: reducedMotion ? 0 : t.visible ? 0 : -8,
                scale: reducedMotion ? 1 : t.visible ? 1 : 0.96,
            }}
            transition={{ duration: reducedMotion ? 0 : 0.2, ease: 'easeOut' }}
            role={t.type === 'error' ? 'alert' : 'status'}
            aria-live={t.type === 'error' ? 'assertive' : 'polite'}
            className={`pointer-events-auto flex max-w-[min(440px,calc(100vw-32px))] items-center gap-3 rounded-2xl border py-3 pr-3 pl-3.5 font-jakarta shadow-[0_18px_42px_rgba(20,35,27,0.16)] ${variant.container}`}
        >
            <span className={`inline-flex size-8.5 shrink-0 items-center justify-center rounded-xl ${variant.badge}`}>
                <Icon
                    size={17}
                    strokeWidth={2.2}
                    aria-hidden="true"
                    className={isLoading ? 'motion-safe:animate-spin' : ''}
                />
            </span>
            <div className="min-w-0 flex-1 text-sm leading-[1.45] font-bold wrap-anywhere">
                {resolveValue(t.message, t)}
            </div>
            {!isLoading && (
                <button
                    type="button"
                    aria-label="Tutup pesan"
                    onClick={() => toast.dismiss(t.id)}
                    className={`inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-[#1f5a3d] ${variant.close}`}
                >
                    <X size={15} aria-hidden="true" />
                </button>
            )}
        </Motion.div>
    );
};

const ToasterConfig = () => {
    return (
        <Toaster
            position="top-center"
            gutter={10}
            containerStyle={{ top: 20 }}
            toastOptions={{ duration: 3500 }}
        >
            {(t) => (t.type === 'custom' ? resolveValue(t.message, t) : <DigiLibToast t={t} />)}
        </Toaster>
    );
};

export default ToasterConfig;
