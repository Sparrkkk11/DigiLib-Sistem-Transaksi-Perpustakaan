import { Link } from 'react-router-dom';
import { Check, Hourglass, X } from 'lucide-react';

const content = {
    approval: {
        pending: { title: 'Verifikasi akun', description: 'Pendaftaran Anda sedang menunggu persetujuan admin. Halaman ini akan diperbarui otomatis begitu ada keputusan.' },
        approved: { title: 'Akun aktif', description: 'Akun Anda sudah dibuat. Sekarang Anda bisa masuk dan mulai meminjam buku.' },
        rejected: { title: 'Pendaftaran ditolak', description: 'Maaf, admin menolak permintaan pendaftaran Anda. Pastikan NIS / NIP dan nama yang dimasukkan sesuai data sekolah.' },
        retryTo: '/register-user',
        retryLabel: 'Daftar ulang',
    },
    reset: {
        pending: { title: 'Reset kata sandi', description: 'Permintaan Anda sedang menunggu persetujuan admin. Halaman ini akan diperbarui otomatis begitu ada keputusan.' },
        approved: { title: 'Kata sandi diganti', description: 'Admin telah menyetujui permintaan Anda. Sekarang Anda bisa masuk dengan kata sandi baru.' },
        rejected: { title: 'Permintaan ditolak', description: 'Mohon maaf, permintaan atur ulang kata sandi Anda ditolak oleh admin.' },
        retryTo: '/forgot-password',
        retryLabel: 'Ajukan ulang',
    },
};

const StatusCard = ({ type, status }) => {
    const config = content[type] || content.approval;
    const current = config[status] || config.pending;
    const isPending = current === config.pending;
    const isApproved = current === config.approved;
    const isRejected = current === config.rejected;
    const Icon = isPending ? Hourglass : isApproved ? Check : X;

    return (
        <section aria-labelledby="waiting-title" className="flex w-full max-w-120 flex-col items-center gap-5 rounded-4xl border border-[#e4e1d6] bg-white px-6 py-10 text-center shadow-[0_24px_60px_rgba(20,35,27,0.08)] sm:px-10 sm:py-12">
            <div role="status" aria-live="polite" aria-atomic="true" className="flex w-full flex-col items-center gap-5">
                <span className={`inline-flex size-24 shrink-0 items-center justify-center rounded-full ${isPending ? 'bg-[#f8ebc8] text-[#6b4700] motion-safe:animate-pulse' : isApproved ? 'bg-[#e3ede6] text-[#1f5a3d]' : 'bg-[#fbe3dc] text-[#8a1f11]'}`}>
                    <Icon size={isRejected ? 38 : 40} strokeWidth={isPending ? 1.8 : 2.2} aria-hidden="true" />
                </span>
                <h1 id="waiting-title" className="m-0 font-display text-[38px] leading-none font-normal sm:text-[44px]">{current.title}</h1>
                <p className={isRejected ? 'm-0 w-full rounded-2xl bg-[#fbe9e7] px-4.5 py-4 text-left text-sm leading-[1.6] font-medium text-[#8a1f11]' : 'm-0 max-w-85 text-[15px] leading-[1.65] text-[#3d4b43]'}>
                    {current.description}
                </p>
            </div>
            {!isPending && (
                <Link to={isApproved ? '/login-user' : config.retryTo} className={`${isApproved ? 'mt-2' : 'mt-1'} inline-flex min-h-13 w-full items-center justify-center rounded-full bg-[#1f5a3d] px-6 text-base font-bold text-white transition-colors hover:bg-[#163f2b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d]`}>
                    {isApproved ? 'Masuk sekarang' : config.retryLabel}
                </Link>
            )}
            {type === 'reset' && isRejected && (
                <Link to="/login-user" className="rounded text-sm font-bold text-[#1f5a3d] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d]">Kembali ke halaman masuk</Link>
            )}
        </section>
    );
};

export default StatusCard;
