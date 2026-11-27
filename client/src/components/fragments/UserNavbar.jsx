import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Compass, Grid2x2, Heart, LogOut, Menu, Scale, X } from 'lucide-react';
import { useSocket } from '../../context/SocketContext';
import { getUserId } from '../../utils/auth';
import LogoHijau from '../../assets/logoHijau.png';
import { PanelButton, PanelModal } from '../common/PanelUI';
import RealtimeToast from '../common/RealtimeToast';

const links = [
    { to: '/user/dashboard/discover', label: 'Discover', icon: Compass, matches: ['/user/dashboard/discover', '/user/book/'] },
    { to: '/user/dashboard/genre', label: 'Kategori Genre', icon: Grid2x2, matches: ['/user/dashboard/genre', '/user/genre/'] },
    { to: '/user/dashboard/favorit', label: 'Favorit', icon: Heart, matches: ['/user/dashboard/favorit'] },
    { to: '/user/dashboard/transaksi', label: 'Transaksi', icon: Scale, matches: ['/user/dashboard/transaksi'] },
];

const UserNavbar = () => {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const socket = useSocket();
    const userId = getUserId();
    const locationRef = useRef(pathname);
    const [mobileOpen, setMobileOpen] = useState(false);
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
            toast.custom(notification => <RealtimeToast notification={notification} message={data.message} onOpen={() => { navigate('/user/dashboard/transaksi'); setMobileOpen(false); }} />, { duration: 5000, position: 'bottom-right' });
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
            <aside className="z-20 flex shrink-0 flex-col gap-8 border-r border-[#e4e1d6] bg-[#fbfaf6] px-5 py-5 lg:sticky lg:top-0 lg:h-svh lg:w-62 lg:overflow-y-auto lg:py-7">
                <div className="flex items-center justify-between gap-3 px-2">
                    <Link to="/user/dashboard/discover" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d]"><img src={LogoHijau} alt="" className="h-9 w-auto" /><span className="flex flex-col leading-[1.2]"><strong className="text-[17px] font-extrabold">DigiLib</strong><span className="text-xs font-semibold text-[#55645b]">Area Anggota</span></span></Link>
                    <button type="button" aria-label={mobileOpen ? 'Tutup menu anggota' : 'Buka menu anggota'} aria-expanded={mobileOpen} aria-controls="member-menu" onClick={() => setMobileOpen(value => !value)} className="inline-flex size-11 cursor-pointer items-center justify-center rounded-xl border border-[#cfcbbd] lg:hidden">{mobileOpen ? <X size={20} /> : <Menu size={20} />}</button>
                </div>
                <div id="member-menu" className={`${mobileOpen ? 'flex' : 'hidden'} flex-1 flex-col gap-8 lg:flex`}>
                    <nav aria-label="Menu anggota" className="flex flex-col gap-1"><p className="px-3 pb-2 text-[11px] font-bold tracking-widest text-[#55645b]">MENU UTAMA</p>{links.map(link => {
                        const active = link.matches.some(path => pathname.startsWith(path));
                        const Icon = link.icon;
                        return <Link key={link.to} to={link.to} aria-current={active ? 'page' : undefined} onClick={() => setMobileOpen(false)} className={`flex min-h-12 items-center gap-3 rounded-[14px] px-3.5 text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5a3d] ${active ? 'bg-[#1f5a3d] font-bold text-white' : 'font-semibold text-[#3d4b43] hover:bg-[#e3ede6]'}`}><Icon size={20} className="shrink-0" aria-hidden="true" />{link.label}{link.label === 'Transaksi' && notice.count > 0 && <span aria-label={`${notice.count} pembaruan transaksi`} className="ml-auto rounded-full bg-[#f3d58b] px-2 py-0.5 text-xs font-extrabold text-[#14231b]">{notice.count}</span>}</Link>;
                    })}</nav>
                    <button type="button" onClick={() => setLogoutOpen(true)} className="mt-auto flex min-h-12 cursor-pointer items-center gap-3 rounded-[14px] border-[1.5px] border-[#e4e1d6] px-3.5 text-[15px] font-bold text-[#3d4b43] hover:bg-[#e3ede6] focus-visible:outline-2 focus-visible:outline-[#1f5a3d]"><LogOut size={20} aria-hidden="true" />Keluar</button>
                </div>
            </aside>
            {logoutOpen && <PanelModal title="Keluar dari akun?" size="confirm" onClose={() => setLogoutOpen(false)} bare alert>
                <div className="flex flex-col items-center gap-4 px-6 pt-10 pb-8 text-center sm:px-8"><span className="inline-flex size-20 items-center justify-center rounded-full bg-[#fbe3dc] text-[#8a1f11]"><LogOut size={34} strokeWidth={1.8} aria-hidden="true" /></span><h3 className="mt-2 font-display text-4xl leading-none font-normal">Keluar dari akun?</h3><p className="text-[15px] leading-[1.65] text-[#3d4b43]">Kamu perlu masuk kembali untuk meminjam buku atau melihat transaksimu.</p><div className="mt-3 flex w-full gap-3"><PanelButton variant="secondary" className="min-h-13 flex-1" onClick={() => setLogoutOpen(false)} autoFocus>Batal</PanelButton><PanelButton variant="danger" className="min-h-13 flex-1" onClick={logout}>Ya, keluar</PanelButton></div></div>
            </PanelModal>}
        </>
    );
};

export default UserNavbar;
