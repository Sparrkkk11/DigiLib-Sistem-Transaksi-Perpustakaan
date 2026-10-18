import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Hourglass, X } from 'lucide-react';

const StatusCard = ({ type, status }) => {
    const navigate = useNavigate();

    const config = {
        approval: {
            titlePending: "Verifikasi Akun",
            descPending: "Menunggu persetujuan Admin...",
            titleApproved: "Akun Aktif!",
            descApproved: "Akunmu telah dibuat. Sekarang kamu bisa login dengan akun yang telah dibuat.",
            titleRejected: "Pendaftaran Ditolak",
            descRejected: "Maaf, Admin menolak permintaan pendaftaranmu. Pastikan NIS/NIP dan nama yang dimasukkan valid sesuai data sekolah.",
            linkRejected: "/register-user",
            textLinkRejected: "Daftar Ulang"
        },
        reset: {
            titlePending: "Reset Password",
            descPending: "Menunggu persetujuan Admin...",
            titleApproved: "Password Diganti!",
            descApproved: "Admin telah menyetujui permintaanmu. Sekarang kamu bisa login dengan password baru.",
            titleRejected: "Pendaftaran Ditolak",
            descRejected: "Mohon maaf, permintaan atur ulang kata sandi Anda ditolak.",
            linkRejected: "/login-user",
            textLinkRejected: "Daftar Ulang"
        }
    };

    const currentConfig = config[type] || config.approval;

    return (
        <div className="bg-white p-10 rounded-[2.5rem] shadow-xl w-full max-w-md text-center border border-gray-100">
            {status === 'pending' && (
                <>
                    <div className="w-24 h-24 bg-yellow-50 text-yellow-500 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse shadow-inner"><Hourglass size={36} /></div>
                    <h2 className="text-2xl font-black text-gray-800 mb-4">{currentConfig.titlePending}</h2>
                    <p className="text-gray-500 text-sm">{currentConfig.descPending}</p>
                </>
            )}
            
            {status === 'approved' && (
                <>
                    <div className="w-24 h-24 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg"><Check size={36} /></div>
                    <h2 className="text-2xl font-black text-gray-800 mb-4">{currentConfig.titleApproved}</h2>
                    <p className="text-gray-500 text-sm mb-8">{currentConfig.descApproved}</p>
                    <button onClick={() => navigate('/login-user')} className="w-full bg-green-800 text-white font-bold py-4 rounded-full shadow-lg hover:bg-green-900 transition">Masuk Sekarang</button>
                </>
            )}

            {status === 'rejected' && (
                <>
                    <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg"><X size={34} /></div>
                    <h2 className="text-2xl font-black text-gray-800 mb-4">{currentConfig.titleRejected}</h2>
                    <div className="bg-red-50 text-red-800 p-4 rounded-xl text-sm font-medium mb-6">
                        {currentConfig.descRejected}
                    </div>
                    <Link to={currentConfig.linkRejected} className="block w-full bg-red-500 text-white font-bold py-4 rounded-full shadow-lg hover:bg-red-700 transition">{currentConfig.textLinkRejected}</Link>
                </>
            )}
        </div>
    );
};

export default StatusCard;
