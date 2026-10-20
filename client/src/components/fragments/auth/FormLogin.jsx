import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, QrCode, LoaderCircle } from 'lucide-react';
import LogoHijau from "../../../assets/logoHijau.png";
import toast from 'react-hot-toast';
import { loginAdmin, loginUser } from "../../../services/authService";
import FormQrLogin from "./FormQrLogin";

const FormLogin = ({type}) => {
    const isAdmin = type === "admin";

    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [isScannerOpen, setIsScannerOpen] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const loginService = isAdmin ? loginAdmin : loginUser;
            const data = await loginService({ email, password });

            const expectedRole = isAdmin ? "ADMIN" : "MEMBER";
            if (data.user.role !== expectedRole) {
                throw new Error(
                    isAdmin 
                    ? "Akses ditolak! Ini adalah area khusus Admin." 
                    : "Akses ditolak! Silahkan login di halaman Admin."
                );
            }

            const tokenKey = isAdmin ? 'admin_token' : 'user_token';
            const userKey = isAdmin ? 'admin_user' : 'user_data';
            
            localStorage.setItem(tokenKey, data.token);
            localStorage.setItem(userKey, JSON.stringify(data.user));

            const successMessage = isAdmin 
                ? "Berhasil login! Halo, Admin 👋" 
                : `Berhasil login! Halo, ${data.user.name} 👋`;
            
            const redirectPath = isAdmin 
                ? '/admin/dashboard' 
                : '/user/dashboard/discover';

            toast.success(successMessage);
            navigate(redirectPath);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const cardName = isAdmin ? "admin" : "anggota";
    const title = isScannerOpen ? `Scan kartu ${cardName}` : isAdmin ? "Masuk Admin" : "Selamat datang kembali";
    const subtitle = isScannerOpen
        ? `Masuk lebih cepat dengan QR code pada kartu ${cardName} Anda.`
        : isAdmin ? "Masuk untuk mengelola perpustakaan sekolah." : "Masuk untuk menelusuri koleksi dan memantau peminjaman Anda.";
    const fieldClasses = "h-13 w-full rounded-[14px] border-[1.5px] border-[#cfcbbd] bg-white px-4.5 text-[15px] text-[#14231b] outline-none transition-colors placeholder:text-[#55645b]/70 focus:border-[#1f5a3d] focus:ring-2 focus:ring-[#1f5a3d]/15 disabled:cursor-wait disabled:opacity-60";

    return (
        <div className="flex w-full max-w-100 flex-col gap-5">
            <div className="flex flex-col gap-3">
                <img src={LogoHijau} alt="DigiLib SMEKDA" className="h-11 w-auto self-start" />
                <h1 className="mt-2 mb-0 font-display text-[48px] leading-none font-normal tracking-[-0.01em]">{title}</h1>
                <div className="h-16 shrink-0">
                    {error && !isScannerOpen ? (
                        <div id={`${type}-login-error`} role="alert" className="h-full overflow-y-auto rounded-[14px] bg-[#fbe9e7] px-4 py-3 text-sm leading-5 font-semibold wrap-break-word text-[#8a1f11]">
                            {error}
                        </div>
                    ) : (
                        <p className="m-0 text-[15px] leading-[1.6] text-[#3d4b43]">{subtitle}</p>
                    )}
                </div>
            </div>

            {isScannerOpen ? (
                <FormQrLogin type={type} setIsScannerOpen={setIsScannerOpen} />
            ) : (
                <div className="flex flex-col gap-5">
                    <form onSubmit={handleLogin} aria-busy={isLoading} className="flex flex-col gap-4.5">
                        <div className="flex flex-col gap-2">
                            <label htmlFor={`${type}-identity`} className="text-sm font-bold">{isAdmin ? "Email / NIP" : "Email / NIS / NISN / NIP"}</label>
                            <input
                                id={`${type}-identity`}
                                name="email"
                                type="text"
                                autoComplete="username"
                                autoCapitalize="none"
                                spellCheck={false}
                                placeholder={isAdmin ? "Masukkan identitas admin" : "Masukkan identitas Anda"}
                                className={fieldClasses}
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                aria-invalid={Boolean(error)}
                                aria-describedby={error ? `${type}-login-error` : undefined}
                                disabled={isLoading}
                                required
                            />
                        </div>
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center justify-between gap-2">
                                <label htmlFor={`${type}-password`} className="text-sm font-bold">Kata sandi</label>
                                {!isAdmin && <Link to="/forgot-password" className="text-[13px] font-bold text-[#1f5a3d] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d]">Lupa kata sandi?</Link>}
                            </div>
                            <div className="relative">
                                <input
                                    id={`${type}-password`}
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="current-password"
                                    placeholder="Masukkan kata sandi"
                                    className={`${fieldClasses} pr-14`}
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    aria-invalid={Boolean(error)}
                                    aria-describedby={error ? `${type}-login-error` : undefined}
                                    disabled={isLoading}
                                    required
                                />
                                <button type="button" onClick={togglePasswordVisibility} disabled={isLoading} aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} aria-pressed={showPassword} className="absolute top-1 right-1 inline-flex size-11 cursor-pointer items-center justify-center rounded-xl text-[#3d4b43] hover:text-[#1f5a3d] focus-visible:outline-2 focus-visible:outline-[#1f5a3d] disabled:cursor-wait">
                                    {showPassword ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
                                </button>
                            </div>
                        </div>
                        <button type="submit" disabled={isLoading} className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-[#1f5a3d] px-6 text-base font-bold text-white transition-colors hover:bg-[#163f2b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d] disabled:cursor-wait disabled:opacity-60">
                            {isLoading && <LoaderCircle size={18} aria-hidden="true" className="motion-safe:animate-spin" />}
                            {isLoading ? "Memproses..." : "Masuk"}
                        </button>
                    </form>
                    <div aria-hidden="true" className="flex items-center gap-4 text-[13px] font-bold text-[#55645b]">
                        <span className="h-px flex-1 bg-[#d6d3c8]" />ATAU<span className="h-px flex-1 bg-[#d6d3c8]" />
                    </div>
                    <button type="button" disabled={isLoading} onClick={() => { setError(""); setIsScannerOpen(true); }} className="inline-flex min-h-13 cursor-pointer items-center justify-center gap-2.5 rounded-full border-[1.5px] border-[#1f5a3d] px-5 py-3 text-base font-bold text-[#1f5a3d] transition-colors hover:bg-[#e3ede6] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d] disabled:cursor-wait disabled:opacity-60">
                        <QrCode size={20} aria-hidden="true" /> Scan kartu {cardName}
                    </button>
                    {!isAdmin && <p className="m-0 text-center text-sm text-[#3d4b43]">Belum punya akun? <Link to="/register-user" className="font-bold text-[#1f5a3d] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d]">Daftar</Link></p>}
                </div>
            )}
        </div>
    );
};

export default FormLogin;
