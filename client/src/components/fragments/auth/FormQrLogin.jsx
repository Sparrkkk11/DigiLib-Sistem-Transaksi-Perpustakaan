import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Html5Qrcode } from 'html5-qrcode';
import toast from "react-hot-toast";
import { loginQR } from "../../../services/authService";

const FormQrLogin = ({ type, setIsScannerOpen }) => {
    const isAdmin = type === "admin";
    const navigate = useNavigate();

    const html5QrCodeRef = useRef(null);
    const isProcessingQRRef = useRef(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleQRLogin = async (decodedText) => {
        // Cegah scanner memanggil fungsi ini berkali-kali dalam 1 detik
        if (isProcessingQRRef.current) return;
        isProcessingQRRef.current = true;

        setIsLoading(true);
        stopScanner();

        // Pengecekan isi QR antisipasi spasi ekstra atau format JSON
        let finalQrSecret = decodedText;
        try {
            const parsed = JSON.parse(decodedText);
            if (parsed && typeof parsed === 'object' && parsed.qrSecret) {
                finalQrSecret = parsed.qrSecret;
            }
        } catch (e) {
            // Abaikan error
        }
        finalQrSecret = finalQrSecret.trim();

        try {
            const data = await loginQR(finalQrSecret);

            const expectedRole = isAdmin ? "ADMIN" : "MEMBER";
            if (data.user.role !== expectedRole) {
                toast.error(
                    isAdmin
                    ? "Kartu ini milik Member. Silakan login di panel Member."
                    : "Kartu ini milik Admin. Silakan login di panel Admin.",
                    { id: 'qr-login-error' }
                );
                isProcessingQRRef.current = false;
                // Jangan tutup scanner biar bisa coba lagi, atau tutup sesuai preferensi
                setIsScannerOpen(false);
                return;
            }

            const tokenKey = isAdmin ? 'admin_token' : 'user_token';
            const userKey = isAdmin ? 'admin_user' : 'user_data';

            localStorage.setItem(tokenKey, data.token);
            localStorage.setItem(userKey, JSON.stringify(data.user));
            
            const successMessage = isAdmin 
                ? `Berhasil login via Kartu Admin! Halo, ${data.user.name} 👋`
                : `Berhasil login via Kartu Member! Halo, ${data.user.name} 👋`;

            const redirectPath = isAdmin 
                ? '/admin/dashboard' 
                : '/user/dashboard/discover';

            toast.success(successMessage, { id: 'qr-login-success' });
            setIsScannerOpen(false);
            navigate(redirectPath);
        } catch (error) {
            console.error("QR Login Error:", error);
            toast.error(error.message || "Gagal membaca kartu. Coba lagi.", { id: 'qr-login-error' });
            isProcessingQRRef.current = false;
            setIsScannerOpen(false);
        } finally {
            setIsLoading(false);
        }
    };

    const stopScanner = () => {
        if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
            html5QrCodeRef.current.stop()
                .then(() => { html5QrCodeRef.current.clear(); })
                .catch(err => console.error("Gagal mematikan kamera", err));
        }
    };

    useEffect(() => {
        // Delay sedikit agar div 'reader' dirender dulu oleh React
        const startScanner = setTimeout(() => {
            const html5QrCode = new Html5Qrcode("reader");
            html5QrCodeRef.current = html5QrCode;

            html5QrCode.start(
                { facingMode: "environment" }, // Prioritaskan kamera belakang jika di HP
                {
                    fps: 10,    // 10 frame per detik (lebih cepat baca)
                    qrbox: { width: 250, height: 250 } // Area kotak scan
                },
                (decodedText) => {
                    // Berhasil scan!
                    handleQRLogin(decodedText);
                },
                (errorMessage) => {
                    // Abaikan error saat sedang mencari QR
                }
            ).catch(err => {
                console.error("Gagal memulai kamera", err);
                toast.error("Gagal mengakses kamera. Pastikan browser diizinkan mengakses kamera.");
            });
        }, 100); // Delay 100ms

        return () => {
            clearTimeout(startScanner);
            stopScanner();
        };
    }, []);

    return (
        <div className="w-full max-w-sm mb-6 animate-enter">
            <div className="bg-gray-50 p-4 rounded-3xl border-2 border-dashed border-[#4e8a68]">
                <p className="text-center text-sm font-bold text-gray-500 mb-4 animate-pulse">
                    {isLoading ? "Memproses Login..." : "Arahkan QR Code ke kamera..."}
                </p>
                
                {/* Kotak tempat kamera muncul */}
                <div id="reader" className="w-full rounded-2xl overflow-hidden mb-4 shadow-inner bg-black"></div>
                
                <button 
                    onClick={() => setIsScannerOpen(false)}
                    disabled={isLoading}
                    className={`w-full py-2 font-bold rounded-xl transition ${isLoading ? 'bg-gray-300 text-gray-500' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'}`}
                >
                    Batal & Gunakan Password
                </button>
            </div>
        </div>
    )
}

export default FormQrLogin;