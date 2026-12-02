import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Book, LayoutDashboard, NotebookPen, Scale, Users, LogOut } from 'lucide-react';
import { useSocket } from '../../../context/SocketContext';
import LogoPutih from '../../../assets/LogoPutih.png';
import { ConfirmModal } from './AdminUI';
import RealtimeToast from '../../common/RealtimeToast';

const links = [
    { to: '/admin/dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
    { to: '/admin/buku', label: 'Data Buku', shortLabel: 'Buku', icon: Book },
    { to: '/admin/anggota', label: 'Data Anggota', shortLabel: 'Anggota', icon: Users },
    { to: '/admin/transaksi', label: 'Transaksi', shortLabel: 'Transaksi', icon: Scale },
    { to: '/admin/request?tab=buku', label: 'Request', shortLabel: 'Request', icon: NotebookPen },
];

const AdminNavbar = () => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const [searchParams] = useSearchParams();
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
    const [requestCount, setRequestCount] = useState(0);
    const socket = useSocket();
    const tab = searchParams.get('tab') || 'buku';

    useEffect(() => {
        if (!socket) return;
        const handleRequest = data => {
            const type = ['buku', 'password', 'register'].includes(data.type) ? data.type : 'buku';
            if (pathname === '/admin/request' && tab === type) return;
            setRequestCount(count => count + 1);
            toast.custom(t => (
                <RealtimeToast notification={t} audience="admin" message={data.message} onOpen={() => { navigate(`/admin/request?tab=${type}`); setRequestCount(0); }} />
            ), { duration: 5000, position: 'bottom-right' });
        };
        socket.on('new_request', handleRequest);
        return () => socket.off('new_request', handleRequest);
    }, [socket, pathname, tab, navigate]);

    const executeLogout = () => {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
        setIsLogoutModalOpen(false);
        navigate('/', { replace: true });
    };

    return (
        <>
            {/* Mobile Sticky Top Header + Desktop Sidebar */}
            <aside className="sticky top-0 z-30 flex shrink-0 flex-col bg-[#14382a] px-4 py-3 text-white shadow-[0_6px_20px_rgba(12,36,26,0.16)] lg:h-svh lg:w-62 lg:gap-8 lg:overflow-y-auto lg:px-5 lg:py-7 lg:shadow-none">
                <div className="flex items-center justify-between gap-3 lg:px-2">
                    <Link to="/admin/dashboard" className="flex items-center gap-2.5 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:gap-3">
                        <img src={LogoPutih} alt="" className="h-8 w-auto lg:h-9" />
                        <span className="flex flex-col leading-[1.2]">
                            <strong className="text-[16px] font-extrabold lg:text-[17px]">DigiLib</strong>
                            <span className="text-[11px] font-semibold text-[#b9d2c3] lg:text-xs">Panel Admin</span>
                        </span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setIsLogoutModalOpen(true)}
                        aria-label="Keluar dari akun admin"
                        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-white/25 px-3.5 text-xs font-bold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white lg:hidden"
                    >
                        <LogOut size={15} aria-hidden="true" />
                        <span>Keluar</span>
                    </button>
                </div>

                {/* Desktop Navigation */}
                <div className="hidden flex-1 flex-col gap-8 lg:flex">
                    <nav aria-label="Menu admin" className="flex flex-col gap-1">
                        {links.map(item => {
                            const { to, label, icon: Icon } = item;
                            const active = pathname === to.split('?')[0];
                            return (
                                <Link
                                    key={to}
                                    to={to}
                                    aria-current={active ? 'page' : undefined}
                                    onClick={() => { if (label === 'Request') setRequestCount(0); }}
                                    className={`flex min-h-12 items-center gap-3 rounded-[14px] px-3.5 text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${active ? 'bg-[#f6f4ee] font-bold text-[#14382a]' : 'font-semibold text-[#cfe0d5] hover:bg-white/10'}`}
                                >
                                    <Icon size={20} className="shrink-0" aria-hidden="true" />
                                    {label}
                                    {label === 'Request' && requestCount > 0 && (
                                        <span className="ml-auto rounded-full bg-[#f3d58b] px-2 py-0.5 text-[10px] font-extrabold text-[#14382a]" aria-label={`${requestCount} permintaan baru`}>
                                            {requestCount}
                                        </span>
                                    )}
                                </Link>
                            );
                        })}
                    </nav>
                    <button
                        type="button"
                        onClick={() => setIsLogoutModalOpen(true)}
                        className="mt-auto flex min-h-12 cursor-pointer items-center gap-3 rounded-[14px] border-[1.5px] border-white/30 px-3.5 text-[15px] font-bold transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                        <LogOut size={20} aria-hidden="true" />Keluar
                    </button>
                </div>
            </aside>

            {/* Mobile Fixed Bottom Navigation Bar */}
            <nav aria-label="Navigasi bawah admin" className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#14382a]/98 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-white shadow-[0_-8px_24px_rgba(12,36,26,0.22)] backdrop-blur-md lg:hidden">
                <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
                    {links.map(item => {
                        const { to, label, shortLabel, icon: Icon } = item;
                        const active = pathname === to.split('?')[0];
                        return (
                            <Link
                                key={to}
                                to={to}
                                aria-current={active ? 'page' : undefined}
                                onClick={() => { if (label === 'Request') setRequestCount(0); }}
                                className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[11px] transition-colors ${active ? 'bg-white/14 font-extrabold text-[#f3d58b]' : 'font-semibold text-[#b9d2c3] hover:text-white'}`}
                            >
                                <Icon size={19} strokeWidth={active ? 2.3 : 1.9} aria-hidden="true" />
                                <span className="truncate">{shortLabel}</span>
                                {label === 'Request' && requestCount > 0 && (
                                    <span className="absolute top-1 right-2.5 inline-flex min-w-4 items-center justify-center rounded-full bg-[#f3d58b] px-1 text-[10px] leading-4 font-extrabold text-[#14382a]">
                                        {requestCount}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </div>
            </nav>

            {isLogoutModalOpen && <ConfirmModal kind="logout" onClose={() => setIsLogoutModalOpen(false)} onConfirm={executeLogout} />}
        </>
    );
};

export default AdminNavbar;
