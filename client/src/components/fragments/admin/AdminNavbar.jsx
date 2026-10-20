import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Book, LayoutDashboard, NotebookPen, Scale, Users, LogOut, Menu, X } from 'lucide-react';
import { useSocket } from '../../../context/SocketContext';
import LogoPutih from '../../../assets/LogoPutih.png';
import { ConfirmModal } from './AdminUI';

const links = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/buku', label: 'Data Buku', icon: Book },
    { to: '/admin/anggota', label: 'Data Anggota', icon: Users },
    { to: '/admin/transaksi', label: 'Transaksi', icon: Scale },
    { to: '/admin/request?tab=buku', label: 'Request', icon: NotebookPen },
];

const AdminNavbar = () => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const [searchParams] = useSearchParams();
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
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
                <button type="button" onClick={() => { navigate(`/admin/request?tab=${type}`); toast.dismiss(t.id); setRequestCount(0); setMobileOpen(false); }} className="w-full max-w-sm cursor-pointer rounded-2xl bg-[#14382a] p-4 text-left font-jakarta text-white shadow-xl focus-visible:outline-2 focus-visible:outline-[#f3d58b]">
                    <strong className="text-sm">Permintaan baru</strong><p className="mt-1 text-sm text-[#cfe0d5]">{data.message}</p>
                </button>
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
            <aside className="z-20 flex shrink-0 flex-col gap-8 bg-[#14382a] px-5 py-5 text-white lg:sticky lg:top-0 lg:h-svh lg:w-62 lg:overflow-y-auto lg:py-7">
                <div className="flex items-center justify-between gap-3 px-2">
                    <Link to="/admin/dashboard" className="flex items-center gap-3 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white" onClick={() => setMobileOpen(false)}>
                        <img src={LogoPutih} alt="" className="h-9 w-auto" />
                        <span className="flex flex-col leading-[1.2]"><strong className="text-[17px] font-extrabold">DigiLib</strong><span className="text-xs font-semibold text-[#b9d2c3]">Panel Admin</span></span>
                    </Link>
                    <button type="button" aria-label={mobileOpen ? 'Tutup menu admin' : 'Buka menu admin'} aria-expanded={mobileOpen} aria-controls="admin-menu" onClick={() => setMobileOpen(open => !open)} className="inline-flex size-11 cursor-pointer items-center justify-center rounded-xl border border-white/30 lg:hidden">{mobileOpen ? <X size={20} /> : <Menu size={20} />}</button>
                </div>
                <div id="admin-menu" className={`${mobileOpen ? 'flex' : 'hidden'} flex-1 flex-col gap-8 lg:flex`}>
                    <nav aria-label="Menu admin" className="flex flex-col gap-1">
                        {links.map(item => {
                            const { to, label, icon: Icon } = item;
                            const active = pathname === to.split('?')[0];
                            return <Link key={to} to={to} aria-current={active ? 'page' : undefined} onClick={() => { setMobileOpen(false); if (label === 'Request') setRequestCount(0); }} className={`flex min-h-12 items-center gap-3 rounded-[14px] px-3.5 text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${active ? 'bg-[#f6f4ee] font-bold text-[#14382a]' : 'font-semibold text-[#cfe0d5] hover:bg-white/10'}`}>
                                <Icon size={20} className="shrink-0" aria-hidden="true" />{label}
                                {label === 'Request' && requestCount > 0 && <span className="ml-auto rounded-full bg-[#f3d58b] px-2 py-0.5 text-[10px] font-extrabold text-[#14382a]" aria-label={`${requestCount} permintaan baru`}>{requestCount}</span>}
                            </Link>;
                        })}
                    </nav>
                    <button type="button" onClick={() => setIsLogoutModalOpen(true)} className="mt-auto flex min-h-12 cursor-pointer items-center gap-3 rounded-[14px] border-[1.5px] border-white/30 px-3.5 text-[15px] font-bold transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"><LogOut size={20} aria-hidden="true" />Keluar</button>
                </div>
            </aside>
            {isLogoutModalOpen && <ConfirmModal kind="logout" onClose={() => setIsLogoutModalOpen(false)} onConfirm={executeLogout} />}
        </>
    );
};

export default AdminNavbar;
