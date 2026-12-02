import { useEffect, useId, useRef } from 'react';
import { LoaderCircle, LogOut, Trash2, X } from 'lucide-react';

export const PanelButton = ({ children, variant = 'primary', compact = false, className = '', type = 'button', ...props }) => {
    const colors = {
        primary: 'bg-[#1f5a3d] text-white hover:bg-[#14382a]',
        secondary: 'border-[1.5px] border-[#cfcbbd] text-[#14231b] hover:bg-[#f6f4ee]',
        danger: 'bg-[#8a1f11] text-white hover:bg-[#6c180d]',
        reject: 'bg-[#fbe3dc] text-[#8a1f11] hover:bg-[#f4cec3]',
        blue: 'bg-[#2e4a5f] text-white hover:bg-[#203646]',
    };
    return <button type={type} className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d] disabled:cursor-wait disabled:opacity-50 ${compact ? 'min-h-10 px-4.5 text-sm' : 'min-h-12 px-6 text-[15px]'} ${colors[variant]} ${className}`} {...props}>{children}</button>;
};

export const PanelPageHeader = ({ title, description, children }) => (
    <header className="flex flex-wrap items-end justify-between gap-4 sm:gap-5">
        <div className="flex flex-col gap-1.5 sm:gap-2">
            <h1 className="m-0 font-display text-[32px] leading-none font-normal tracking-[-0.01em] sm:text-5xl">{title}</h1>
            <p className="m-0 text-sm text-[#3d4b43] sm:text-base">{description}</p>
        </div>
        {children}
    </header>
);

export const PanelTable = ({ headers, children, label }) => (
    <section aria-label={label} className="min-w-0 overflow-hidden rounded-2xl border border-[#e4e1d6] bg-white sm:rounded-3xl">
        <div className="digilib-scroll overflow-x-auto" tabIndex={0} role="region" aria-label={`${label}, tabel dapat digeser`}>
            <table className="w-full min-w-150 border-collapse text-left">
                <thead className="border-b border-[#e4e1d6] bg-[#fbfaf6] text-[11px] font-bold tracking-[0.08em] text-[#55645b] uppercase sm:text-xs">
                    <tr>{headers.map((header, index) => <th key={header} scope="col" className={`px-4 py-3.5 sm:px-6 sm:py-4 ${header === 'Aksi' ? 'text-right' : index === 0 && header === 'Pin' ? 'w-14 text-center sm:w-16' : ''}`}>{header}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-[#f0ede2] text-sm">{children}</tbody>
            </table>
        </div>
    </section>
);

export const TableMessage = ({ columns, loading, error, empty = 'Belum ada data.', onRetry }) => (
    <tr><td colSpan={columns} className="px-6 py-12 text-center text-sm text-[#55645b]">
        {loading ? <span role="status" className="inline-flex items-center gap-2"><LoaderCircle size={18} className="motion-safe:animate-spin" />Memuat data...</span> : error ? <div role="alert" className="flex flex-col items-center gap-4"><p>{error}</p>{onRetry && <PanelButton variant="secondary" compact onClick={onRetry}>Coba lagi</PanelButton>}</div> : empty}
    </td></tr>
);

export const RowAction = ({ children, tone = 'green', ...props }) => (
    <button type="button" className={`inline-flex min-h-10 cursor-pointer items-center rounded-full px-3.5 text-sm font-bold hover:bg-[#f6f4ee] focus-visible:outline-2 focus-visible:outline-[#1f5a3d] disabled:cursor-wait disabled:opacity-50 ${tone === 'red' ? 'text-[#8a1f11]' : tone === 'blue' ? 'text-[#2e4a5f]' : 'text-[#1f5a3d]'}`} {...props}>{children}</button>
);

export const PanelField = ({ label, children, htmlFor, className = '' }) => <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}><label htmlFor={htmlFor} className="text-[13px] font-bold">{label}</label>{children}</div>;

export const FormError = ({ message }) => {
    const ref = useRef(null);
    useEffect(() => {
        if (message) ref.current?.focus();
    }, [message]);
    return message ? <p ref={ref} role="alert" tabIndex={-1} className="rounded-xl bg-[#fbe9e7] px-4 py-3 text-sm leading-6 text-[#8a1f11] focus:outline-none">{message}</p> : null;
};

export const PanelModal = ({ title, children, onClose, busy = false, size = 'form', bare = false, alert = false, descriptionId }) => {
    const ref = useRef(null);
    const titleId = useId();
    useEffect(() => {
        const dialog = ref.current;
        const previousFocus = document.activeElement;
        const previousOverflow = document.body.style.overflow;
        dialog.showModal();
        document.body.style.overflow = 'hidden';
        return () => {
            dialog.close();
            document.body.style.overflow = previousOverflow;
            if (previousFocus?.isConnected) previousFocus.focus();
        };
    }, []);
    const widths = { form: 'max-w-180', member: 'max-w-120', profile: 'max-w-135', return: 'max-w-110', detail: 'max-w-260', confirm: 'max-w-105' };
    return (
        <dialog ref={ref} role={alert ? 'alertdialog' : 'dialog'} aria-modal="true" aria-labelledby={titleId} aria-describedby={descriptionId} onCancel={event => { event.preventDefault(); if (!busy) onClose(); }} onClick={event => {
            if (event.target !== event.currentTarget || busy) return;
            const rect = event.currentTarget.getBoundingClientRect();
            if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
        }} className={`digilib-scroll fixed inset-0 m-auto max-h-[calc(100svh-32px)] w-[calc(100%-32px)] overflow-y-auto rounded-4xl border-0 bg-white p-0 font-jakarta text-[#14231b] shadow-[0_32px_80px_rgba(0,0,0,0.35)] backdrop:bg-[#0c241a]/62 ${widths[size]}`}>
            {bare ? <h2 id={titleId} className="sr-only">{title}</h2> : <div className="flex items-center justify-between gap-4 px-6 pt-6 sm:px-9 sm:pt-8"><h2 id={titleId} className="m-0 font-display text-4xl leading-none font-normal">{title}</h2><ModalClose onClick={onClose} disabled={busy} /></div>}
            <div className={bare ? '' : 'px-6 pt-5 pb-6 sm:px-9 sm:pb-8'}>{children}</div>
        </dialog>
    );
};

export const ModalClose = ({ className = '', ...props }) => <button type="button" aria-label="Tutup" className={`inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#55645b] hover:bg-[#f6f4ee] focus-visible:outline-2 focus-visible:outline-[#1f5a3d] disabled:cursor-wait disabled:opacity-50 ${className}`} {...props}><X size={22} aria-hidden="true" /></button>;

export const ConfirmModal = ({ kind = 'delete', onClose, onConfirm, busy = false, error, name }) => {
    const descriptionId = useId();
    const isLogout = kind === 'logout';
    const Icon = isLogout ? LogOut : Trash2;
    return (
        <PanelModal title={isLogout ? 'Keluar aplikasi?' : 'Hapus data ini?'} onClose={onClose} busy={busy} size="confirm" bare alert descriptionId={descriptionId}>
            <div className="flex flex-col items-center gap-4 px-6 pt-10 pb-8 text-center sm:px-8">
                <span className="inline-flex size-20 items-center justify-center rounded-full bg-[#fbe3dc] text-[#8a1f11]"><Icon size={34} strokeWidth={1.8} aria-hidden="true" /></span>
                <h3 className="mt-2 font-display text-4xl leading-none font-normal">{isLogout ? 'Keluar aplikasi?' : 'Hapus data ini?'}</h3>
                <p id={descriptionId} className="text-[15px] leading-[1.65] text-pretty text-[#3d4b43]">{isLogout ? 'Sesi Anda akan diakhiri dan Anda harus masuk kembali untuk mengakses perpustakaan.' : <>Data {name && <strong className="wrap-anywhere">{name}</strong>} akan dihapus secara permanen dan tidak dapat dikembalikan.</>}</p>
                <FormError message={error} />
                <div className="mt-3 flex w-full gap-3"><PanelButton variant="secondary" className="min-h-13 flex-1" onClick={onClose} disabled={busy} autoFocus>Batal</PanelButton><PanelButton variant="danger" className="min-h-13 flex-1" onClick={onConfirm} disabled={busy}>{busy ? 'Memproses...' : isLogout ? 'Ya, keluar' : 'Ya, hapus'}</PanelButton></div>
            </div>
        </PanelModal>
    );
};
