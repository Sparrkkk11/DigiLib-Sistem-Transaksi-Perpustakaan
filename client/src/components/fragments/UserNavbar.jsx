import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Compass, Grid2x2, Heart, LogOut, Scale, ScanBarcode } from 'lucide-react';
import { useSocket } from '../../context/SocketContext';
import { getUserId } from '../../utils/auth';
import LogoHijau from '../../assets/logoHijau.png';
import { PanelButton, PanelModal } from '../common/PanelUI';
import RealtimeToast from '../common/RealtimeToast';

const links = [
    { to: '/user/dashboard/discover', label: 'Discover', shortLabel: 'Discover', icon: Compass, matches: ['/user/dashboard/discover', '/user/book/'] },
    { to: '/user/dashboard/genre', label: 'Kategori Genre', shortLabel: 'Genre', icon: Grid2x2, matches: ['/user/dashboard/genre', '/user/genre/'] },
    { to: '/user/dashboard/fast-transaction', label: 'Transaksi Cepat', shortLabel: 'Scan', icon: ScanBarcode, matches: ['/user/dashboard/fast-transaction'], featured: true },
    { to: '/user/dashboard/favorit', label: 'Favorit', shortLabel: 'Favorit', icon: Heart, matches: ['/user/dashboard/favorit'] },
    { to: '/user/dashboard/transaksi', label: 'Transaksi', shortLabel: 'Transaksi', icon: Scale, matches: ['/user/dashboard/transaksi'] },
];

const UserNavbar = () => {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const socket = useSocket();
    const userId = getUserId();
    const locationRef = useRef(pathname);
    const [logoutOpen, setLogoutOpen] = useState(false);
    const [notice, setNotice] = useState({ path: pathname, count: 0 });
    if (notice.path !== pathname) setNotice({ path: pathname, count: pathname === '/user/dashboard/transaksi' ? 0 : notice.count });

    useEffect(() => { locationRef.current = pathname; }, [pathname]);
    useEffect(() => {
        if (!socket || !userId) return;
        const joinRoom = () => socket.emit('join_room', `user_${userId}`);
        socket.on('connect', joinRoom);
        if (socket.connected) joinRoom();
        return () => socket.off('connect', joinRoom);
    }, [socket, userId]);
    useEffect(() => {
        if (!socket) return;
        const handleUpdate = data => {
            if (locationRef.current === '/user/dashboard/transaksi') return;
            setNotice(current => ({ ...current, count: current.count + 1 }));
            toast.custom(notification => <RealtimeToast notification={notification} message={data.message} onOpen={() => { navigate('/user/dashboard/transaksi'); }} />, { duration: 5000, position: 'bottom-right' });
        };
        socket.on('transaction_update', handleUpdate);
        return () => socket.off('transaction_update', handleUpdate);
    }, [socket, navigate]);

    const logout = () => {
        localStorage.removeItem('user_token'); localStorage.removeItem('user_data');
        setLogoutOpen(false); navigate('/', { replace: true });
    };

    return (
        <>
            {/* Mobile Sticky Top Header + Desktop Sidebar */}
            <aside className="sticky top-0 z-30 flex shrink-0 flex-col border-b border-[#e4e1d6] bg-[#fbfaf6]/95 px-4 py-3 backdrop-blur-md lg:h-svh lg:w-62 lg:gap-8 lg:overflow-y-auto lg:border-r lg:border-b-0 lg:bg-[#fbfaf6] lg:px-5 lg:py-7">
                <div className="flex items-center justify-between gap-3 lg:px-2">
                    <Link to="/user/dashboard/discover" className="flex items-center gap-2.5 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d] lg:gap-3">
                        <img src={LogoHijau} alt="" className="h-8 w-auto lg:h-9" />
                        <span className="flex flex-col leading-[1.2]">
                            <strong className="text-[16px] font-extrabold lg:text-[17px]">DigiLib</strong>
                            <span className="text-[11px] font-semibold text-[#55645b] lg:text-xs">Area Anggota</span>
                        </span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setLogoutOpen(true)}
                        aria-label="Keluar dari akun"
                        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#d6d3c8] bg-white px-3.5 text-xs font-bold text-[#3d4b43] transition-colors hover:bg-[#e3ede6] hover:text-[#1f5a3d] focus-visible:outline-2 focus-visible:outline-[#1f5a3d] lg:hidden"
                    >
                        <LogOut size={15} aria-hidden="true" />
                        <span>Keluar</span>
                    </button>
                </div>

                {/* Desktop Navigation */}
                <div className="hidden flex-1 flex-col gap-8 lg:flex">
                    <nav aria-label="Menu anggota" className="flex flex-col gap-1">
                        <p className="px-3 pb-2 text-[11px] font-bold tracking-widest text-[#55645b]">MENU UTAMA</p>
                        {links.map(link => {
                            const active = link.matches.some(path => pathname.startsWith(path));
                            const Icon = link.icon;
                            return (
                                <Link
                                    key={link.to}
                                    to={link.to}
                                    aria-current={active ? 'page' : undefined}
                                    className={`flex min-h-12 items-center gap-3 rounded-[14px] px-3.5 text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5a3d] ${active ? 'bg-[#1f5a3d] font-bold text-white' : 'font-semibold text-[#3d4b43] hover:bg-[#e3ede6]'}`}
                                >
                                    <Icon size={20} className="shrink-0" aria-hidden="true" />
                                    {link.label}
                                    {link.label === 'Transaksi' && notice.count > 0 && (
                                        <span aria-label={`${notice.count} pembaruan transaksi`} className="ml-auto rounded-full bg-[#f3d58b] px-2 py-0.5 text-xs font-extrabold text-[#14231b]">
                                            {notice.count}
                                        </span>
                                    )}
                                </Link>
                            );
                        })}
                    </nav>
                    <button
                        type="button"
                        onClick={() => setLogoutOpen(true)}
                        className="mt-auto flex min-h-12 cursor-pointer items-center gap-3 rounded-[14px] border-[1.5px] border-[#e4e1d6] px-3.5 text-[15px] font-bold text-[#3d4b43] hover:bg-[#e3ede6] focus-visible:outline-2 focus-visible:outline-[#1f5a3d]"
                    >
                        <LogOut size={20} aria-hidden="true" />Keluar
                    </button>
                </div>
            </aside>

            {/* Mobile Fixed Bottom Navigation Bar */}
            <nav aria-label="Navigasi bawah anggota" className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e4e1d6] bg-[#fbfaf6]/98 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(20,35,27,0.08)] backdrop-blur-md lg:hidden">
                <div className="mx-auto grid max-w-md grid-cols-5 items-end gap-1">
                    {links.map(link => {
                        const active = link.matches.some(path => pathname.startsWith(path));
                        const Icon = link.icon;
                        if (link.featured) {
                            return (
                                <Link
                                    key={link.to}
                                    to={link.to}
                                    aria-current={active ? 'page' : undefined}
                                    className="flex flex-col items-center justify-center gap-1 pb-1"
                                >
                                    <span className={`-mt-5 inline-flex size-12 items-center justify-center rounded-full shadow-[0_8px_20px_rgba(31,90,61,0.34)] ring-4 ring-[#fbfaf6] transition-transform active:scale-95 ${active ? 'bg-[#14382a] text-[#f3d58b]' : 'bg-[#1f5a3d] text-white'}`}>
                                        <Icon size={21} strokeWidth={2.2} aria-hidden="true" />
                                    </span>
                                    <span className={`text-[11px] ${active ? 'font-extrabold text-[#1f5a3d]' : 'font-bold text-[#3d4b43]'}`}>
                                        {link.shortLabel}
                                    </span>
                                </Link>
                            );
                        }
                        return (
                            <Link
                                key={link.to}
                                to={link.to}
                                aria-current={active ? 'page' : undefined}
                                className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[11px] transition-colors ${active ? 'bg-[#e3ede6] font-extrabold text-[#1f5a3d]' : 'font-semibold text-[#55645b] hover:text-[#1f5a3d]'}`}
                            >
                                <Icon size={19} strokeWidth={active ? 2.3 : 1.9} aria-hidden="true" />
                                <span className="truncate">{link.shortLabel}</span>
                                {link.label === 'Transaksi' && notice.count > 0 && (
                                    <span className="absolute top-1 right-2.5 inline-flex min-w-4 items-center justify-center rounded-full bg-[#f3d58b] px-1 text-[10px] leading-4 font-extrabold text-[#14231b]">
                                        {notice.count}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </div>
            </nav>

            {logoutOpen && <PanelModal title="Keluar dari akun?" size="confirm" onClose={() => setLogoutOpen(false)} bare alert>
                <div className="flex flex-col items-center gap-4 px-6 pt-10 pb-8 text-center sm:px-8"><span className="inline-flex size-20 items-center justify-center rounded-full bg-[#fbe3dc] text-[#8a1f11]"><LogOut size={34} strokeWidth={1.8} aria-hidden="true" /></span><h3 className="mt-2 font-display text-4xl leading-none font-normal">Keluar dari akun?</h3><p className="text-[15px] leading-[1.65] text-[#3d4b43]">Kamu perlu masuk kembali untuk meminjam buku atau melihat transaksimu.</p><div className="mt-3 flex w-full gap-3"><PanelButton variant="secondary" className="min-h-13 flex-1" onClick={() => setLogoutOpen(false)} autoFocus>Batal</PanelButton><PanelButton variant="danger" className="min-h-13 flex-1" onClick={logout}>Ya, keluar</PanelButton></div></div>
            </PanelModal>}
        </>
    );
};

export default UserNavbar;
