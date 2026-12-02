import { apiFetch } from "../../services/apiFetch.js";
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSocket } from '../../context/SocketContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import StatusCard from '../../components/fragments/auth/StatusCard';
import LogoHijau from '../../assets/logoHijau.png';

const Waiting = ({ type }) => {
    useDocumentTitle(type === "approval" ? "Tunggu Persetujuan" : "Reset Kata Sandi");

    const { email } = useParams();
    const decodedEmail = decodeURIComponent(email || '').trim().toLowerCase();
    const socket = useSocket();
    const [status, setStatus] = useState('pending');

    useEffect(() => {
        if (!socket || !decodedEmail) return;
        socket.emit("join_room", decodedEmail);

        const eventName = type === "approval" ? "account_status" : "reset_status";

        socket.on(eventName, (data) => {
            if (data.approved) setStatus('approved');
            if (data.rejected) setStatus('rejected');
        });

        const checkStatus = async () => {
            try {
                const endpoint = type === "approval" ? `registration-status` : `reset-status`;
                const res = await apiFetch(`http://localhost:5000/api/auth/${endpoint}/${encodeURIComponent(decodedEmail)}`);
                if (res.status === 404) {
                    setStatus('rejected');
                } else if (res.ok) {
                    const data = await res.json();
                    if (data.approved) setStatus('approved');
                }
            } catch (error) { console.error(error); }
        };

        const interval = setInterval(() => {
            if (status === 'pending') checkStatus();
        }, 3000);

        return () => { socket.off(eventName); clearInterval(interval); };
    }, [socket, decodedEmail, status, type]);

    return (
            <div className="flex min-h-svh flex-col bg-[#F6F4EE] font-jakarta text-[#14231b]">
                <header className="flex w-full items-center px-6 py-6 sm:px-12">
                    <Link to="/" aria-label="DigiLib, kembali ke beranda" className="rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d]">
                        <img src={LogoHijau} alt="DigiLib" className="h-10 w-auto" />
                    </Link>
                </header>
                <main className="flex flex-1 items-center justify-center px-6 pt-4 pb-16">
                    <StatusCard type={type} status={status} />
                </main>
            </div>
    );
};

export default Waiting;
